import { expect,test } from "@playwright/test";

const api=process.env.TEST_API_URL??"http://127.0.0.1:4001/api/v1";
test("storefront and catalog are backed by the isolated API",async({page,request})=>{
  await page.goto("/");
  await expect(page.locator("body")).toContainText(/رِواق|رواق/);
  const catalog=await request.get(`${api}/products?search=cup`);
  expect(catalog.ok()).toBeTruthy();
  expect(await catalog.json()).toEqual(expect.arrayContaining([expect.objectContaining({slug:"cup-samar"})]));
  await page.goto("/search?q=cup");
  await expect(page.locator("body")).toContainText("كوب");
});

test("capture current storefront and operations screens",async({page})=>{
  await page.goto("/");
  await page.screenshot({path:"docs/portfolio/evidence/storefront-home.png",fullPage:true});
  await page.goto("/products/cup-samar");
  await page.screenshot({path:"docs/portfolio/evidence/product-detail.png",fullPage:true});
  await page.goto("/admin");
  await page.getByPlaceholder("ADMIN_API_KEY").fill(process.env.TEST_ADMIN_KEY??"playwright-test-only");
  await expect(page.locator(".metric-grid")).toBeVisible();
  await expect(page.locator(".admin-alert")).toHaveCount(0);
  await page.screenshot({path:"docs/portfolio/evidence/admin-overview.png",fullPage:true});
  await page.goto("/admin/crm");
  await page.getByPlaceholder("ADMIN_API_KEY").fill(process.env.TEST_ADMIN_KEY??"playwright-test-only");
  await expect(page.locator(".admin-panel table")).toBeVisible();
  await page.screenshot({path:"docs/portfolio/evidence/crm-pipeline.png",fullPage:true});
  await page.setViewportSize({width:390,height:844});
  await page.goto("/");
  await page.screenshot({path:"docs/portfolio/evidence/storefront-mobile.png",fullPage:true});
});

test("customer checkout persists and order ownership is enforced",async({request})=>{
  const unique=crypto.randomUUID();
  const register=async(email:string)=>request.post(`${api}/auth/register`,{data:{email,password:"Synthetic-pass-2026",name:"عميل تجريبي"}});
  const first=await register(`e2e-${unique}@example.test`);
  expect(first.ok()).toBeTruthy();
  const cookie=first.headers()["set-cookie"].split(";")[0];
  const productResponse=await request.get(`${api}/products?slug=cup-samar`);
  const product=(await productResponse.json())[0];
  const savedCart=await request.put(`${api}/cart`,{headers:{cookie},data:{items:[{variantId:product.variant_id,quantity:1}]}});
  expect(savedCart.ok()).toBeTruthy();
  const persistedCart=await (await request.get(`${api}/cart`,{headers:{cookie}})).json();
  expect(persistedCart).toEqual(expect.arrayContaining([expect.objectContaining({variant_id:product.variant_id,quantity:1})]));
  const checkout=await request.post(`${api}/orders/checkout`,{headers:{cookie},data:{idempotencyKey:`e2e-${unique}`,items:[{variantId:product.variant_id,quantity:1}],address:{recipient:"عميل تجريبي",phone:"0500000000",city:"الرياض",district:"اختبار",street:"شارع تجريبي"}}});
  expect(checkout.ok()).toBeTruthy();
  const order=await checkout.json();
  expect(String(order.total)).toBe("95.00");
  expect(await (await request.get(`${api}/cart`,{headers:{cookie}})).json()).toEqual([]);
  const second=await register(`e2e-other-${unique}@example.test`);
  const otherCookie=second.headers()["set-cookie"].split(";")[0];
  const own=await request.get(`${api}/account/orders/${order.id}`,{headers:{cookie}});
  expect(await own.json()).toEqual(expect.arrayContaining([expect.objectContaining({id:order.id})]));
  const foreign=await request.get(`${api}/account/orders/${order.id}`,{headers:{cookie:otherCookie}});
  expect(await foreign.json()).toEqual([]);
  const replay=()=>request.post(`${api}/orders/checkout`,{headers:{cookie},data:{idempotencyKey:`e2e-${unique}`,items:[{variantId:product.variant_id,quantity:1}],address:{recipient:"عميل تجريبي",phone:"0500000000",city:"الرياض",district:"اختبار",street:"شارع تجريبي"}}});
  const [replayA,replayB]=await Promise.all([replay(),replay()]);
  expect((await replayA.json()).id).toBe(order.id);
  expect((await replayB.json()).id).toBe(order.id);
});

test("concurrent purchases cannot oversell and admin price changes reach catalog",async({request})=>{
  const marker=crypto.randomUUID().replaceAll("-","");
  const created=await request.post(`${api}/admin/products`,{headers:{"x-admin-key":process.env.TEST_ADMIN_KEY??"playwright-test-only"},data:{slug:`test-${marker}`,name:"وعاء اختبار",nameEn:"Test Bowl",description:"Synthetic test",category:"ceramics",sku:`E2E-${marker}`,price:0.10,stock:1,image:"https://example.test/test.png"}});
  expect(created.ok()).toBeTruthy();
  const variant=(await created.json()).variantId;
  const purchase=(idempotencyKey:string)=>request.post(`${api}/orders/checkout`,{data:{idempotencyKey,items:[{variantId:variant,quantity:1}],address:{recipient:"Synthetic",phone:"0500000000",city:"Riyadh",district:"Test",street:"Test street"}}});
  const [a,b]=await Promise.all([purchase(`race-a-${marker}`),purchase(`race-b-${marker}`)]);
  expect([a.status(),b.status()].filter(status=>status===201||status===200)).toHaveLength(1);
  expect([a.status(),b.status()].filter(status=>status===400)).toHaveLength(1);
  const edited=await request.patch(`${api}/admin/products/${variant}`,{headers:{"x-admin-key":process.env.TEST_ADMIN_KEY??"playwright-test-only"},data:{price:0.20}});
  expect(edited.ok()).toBeTruthy();
  const catalog=await request.get(`${api}/products?slug=test-${marker}`);
  expect(String((await catalog.json())[0].price)).toBe("0.20");
});

test("login throttling returns 429 after repeated failures",async({request})=>{
  const email=`locked-${crypto.randomUUID()}@example.test`;
  for(let i=0;i<5;i++) expect((await request.post(`${api}/auth/login`,{data:{email,password:"wrong-password"}})).status()).toBe(403);
  expect((await request.post(`${api}/auth/login`,{data:{email,password:"wrong-password"}})).status()).toBe(429);
});

test("category and coupon management enforce checkout redemption and feed database reports",async({request})=>{
  const key=process.env.TEST_ADMIN_KEY??"playwright-test-only",headers={"x-admin-key":key},marker=crypto.randomUUID().replaceAll("-","");
  const category=await request.post(`${api}/admin/categories`,{headers,data:{slug:`e2e-${marker}`,name:"قسم اختبار",nameEn:"Test Category",description:"synthetic",position:80}});
  expect(category.ok()).toBeTruthy();
  const categoryId=(await category.json()).id;
  expect((await request.get(`${api}/admin/categories`,{headers})).ok()).toBeTruthy();
  const product=await request.post(`${api}/admin/products`,{headers,data:{slug:`coupon-${marker}`,name:"منتج كوبون",nameEn:"Coupon Product",description:"Synthetic",category:`e2e-${marker}`,sku:`CP-${marker}`,price:150,stock:2,image:"https://example.test/coupon.png"}});
  expect(product.ok()).toBeTruthy();
  const variant=(await product.json()).variantId,code=`E2E${marker.slice(0,10).toUpperCase()}`;
  const coupon=await request.post(`${api}/admin/coupons`,{headers,data:{code,discountType:"percent",discountValue:10,minimumSubtotal:100,maxRedemptions:1,perCustomerLimit:1}});
  expect(coupon.ok()).toBeTruthy();
  const preview=await request.post(`${api}/coupons/validate`,{data:{code,items:[{variantId:variant,quantity:1}]}});
  expect(preview.ok()).toBeTruthy();
  expect(String((await preview.json()).discount)).toBe("15.00");
  const order=await request.post(`${api}/orders/checkout`,{data:{idempotencyKey:`coupon-${marker}`,couponCode:code,items:[{variantId:variant,quantity:1}],address:{recipient:"Synthetic",phone:"0500000000",city:"Riyadh",district:"Test",street:"Test"}}});
  expect(order.ok()).toBeTruthy();
  expect(String((await order.json()).total)).toBe("135.00");
  const rejected=await request.post(`${api}/coupons/validate`,{data:{code,items:[{variantId:variant,quantity:1}]}});
  expect(rejected.status()).toBe(400);
  const reports=await request.get(`${api}/admin/reports`,{headers});
  expect(reports.ok()).toBeTruthy();
  expect((await reports.json()).topProducts).toEqual(expect.arrayContaining([expect.objectContaining({product:"منتج كوبون"})]));
  const lead=await request.post(`${api}/admin/crm/leads`,{headers,data:{name:"عميل CRM اختبار",email:`crm-${marker}@example.test`,title:"متابعة تجريبية",amount:250,stage:"new"}});
  expect(lead.ok()).toBeTruthy();
  const leadResult=await lead.json(),leadId=leadResult.leadId;
  const activity=await request.post(`${api}/admin/crm/activities`,{headers,data:{leadId,title:"اتصال متابعة"}});
  expect(activity.ok()).toBeTruthy();
  const activityId=(await activity.json()).id;
  expect((await request.patch(`${api}/admin/crm/activities/${activityId}`,{headers,data:{completed:true}})).ok()).toBeTruthy();
  const staff=await request.post(`${api}/auth/register`,{data:{email:`sales-${marker}@example.test`,password:"Synthetic-pass-2026",name:"موظف مبيعات اختبار"}});
  expect(staff.ok()).toBeTruthy();
  const staffUser=await staff.json(),staffCookie=staff.headers()["set-cookie"].split(";")[0];
  expect((await request.patch(`${api}/admin/staff/${staffUser.id}/roles`,{headers,data:{roles:["sales"]}})).ok()).toBeTruthy();
  expect((await request.patch(`${api}/admin/crm/leads/${leadId}`,{headers,data:{assignedUserId:staffUser.id,status:"qualified"}})).ok()).toBeTruthy();
  const opportunity=await request.patch(`${api}/admin/crm/opportunities/${leadResult.opportunityId}`,{headers:{cookie:staffCookie},data:{stage:"proposal",amount:300}});
  expect(opportunity.ok()).toBeTruthy();
  const assigned=await request.get(`${api}/admin/crm`,{headers:{cookie:staffCookie}});
  expect(await assigned.json()).toEqual(expect.arrayContaining([expect.objectContaining({id:leadId,status:"qualified"})]));
  const unassigned=await request.post(`${api}/admin/crm/leads`,{headers,data:{name:"فرصة غير مسندة",title:"خصوصية التعيين",amount:100,stage:"new"}});
  expect(unassigned.ok()).toBeTruthy();
  expect(await (await request.get(`${api}/admin/crm`,{headers:{cookie:staffCookie}})).json()).not.toEqual(expect.arrayContaining([expect.objectContaining({id:(await unassigned.json()).leadId})]));
  expect((await request.patch(`${api}/admin/crm/leads/${(await unassigned.json()).leadId}`,{headers:{cookie:staffCookie},data:{status:"qualified"}})).status()).toBe(404);
  expect((await request.patch(`${api}/admin/categories/${categoryId}`,{headers,data:{slug:`e2e-${marker}-updated`,name:"قسم معدل",nameEn:"Updated Category",description:"synthetic",position:81,active:false}})).ok()).toBeTruthy();
});
