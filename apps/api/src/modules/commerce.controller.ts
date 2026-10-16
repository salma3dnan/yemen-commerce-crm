import { Body, Controller, ForbiddenException, Get, Headers, Param, Patch, Post, Put, Query, Res, Req } from "@nestjs/common";
import type { Request, Response } from "express";
import { IsArray, IsEmail, IsInt, IsNumber, IsOptional, IsString, IsUUID, Max, Min, MinLength, MaxLength, ValidateNested } from "class-validator";
import { Type } from "class-transformer";
import { CommerceService } from "./commerce.service";

class CheckoutItem { @IsUUID() variantId!: string; @IsInt() @Min(1) @Max(50) quantity!: number; }
class Address { @IsString() recipient!: string; @IsString() phone!: string; @IsString() city!: string; @IsString() district!: string; @IsString() street!: string; @IsOptional() @IsString() details?: string; }
class CheckoutDto { @IsString() idempotencyKey!: string; @IsOptional() @IsString() couponCode?:string; @IsArray() @ValidateNested({each:true}) @Type(()=>CheckoutItem) items!: CheckoutItem[]; @ValidateNested() @Type(()=>Address) address!: Address; }
class CategoryDto { @IsString() slug!:string; @IsString() name!:string; @IsString() nameEn!:string; @IsOptional() @IsString() description?:string; @Type(()=>Number) @IsInt() @Min(0) position!:number; @IsOptional() @IsUUID() parentId?:string|null; @IsOptional() active?:boolean; }
class CouponDto { @IsString() code!:string; @IsString() discountType!:string; @Type(()=>Number) @IsNumber({maxDecimalPlaces:2}) @Min(0.01) discountValue!:number; @IsOptional() @Type(()=>Number) @IsNumber({maxDecimalPlaces:2}) @Min(0) minimumSubtotal?:number; @IsOptional() @Type(()=>Number) @IsInt() @Min(1) maxRedemptions?:number; @IsOptional() @Type(()=>Number) @IsInt() @Min(1) perCustomerLimit?:number; @IsOptional() @IsString() startsAt?:string; @IsOptional() @IsString() endsAt?:string; @IsOptional() active?:boolean; }
class CouponPreviewDto { @IsString() code!:string; @IsArray() @ValidateNested({each:true}) @Type(()=>CheckoutItem) items!:CheckoutItem[]; }
class AdjustDto { @IsUUID() variantId!: string; @IsInt() @Min(-10000) @Max(10000) quantity!: number; @IsString() note!: string; }
class OrderStatusDto { @IsString() status!: string; }
class RegisterDto { @IsEmail() email!: string; @IsString() @MinLength(10) @MaxLength(128) password!: string; @IsString() @MinLength(2) @MaxLength(120) name!: string; }
class LoginDto { @IsEmail() email!: string; @IsString() @MinLength(1) @MaxLength(128) password!: string; }
class ProductPriceDto { @Type(()=>Number) @IsNumber({maxDecimalPlaces:2}) @Min(0) price!: number; }
class CreateProductDto { @IsString() slug!:string; @IsString() name!:string; @IsString() nameEn!:string; @IsString() description!:string; @IsString() category!:string; @IsString() sku!:string; @Type(()=>Number) @IsNumber({maxDecimalPlaces:2}) @Min(0) price!:number; @Type(()=>Number) @IsInt() @Min(0) @Max(100000) stock!:number; @IsString() image!:string; }
class LeadDto { @IsString() @MinLength(2) name!: string; @IsOptional() @IsEmail() email?:string; @IsOptional() @IsString() phone?:string; @IsString() @MinLength(2) title!:string; @Type(()=>Number) @IsNumber({maxDecimalPlaces:2}) @Min(0) amount!:number; @IsString() stage!:string; }
class LeadUpdateDto { @IsOptional() @IsString() status?:string; @IsOptional() @IsUUID() assignedUserId?:string|null; }
class ActivityDto { @IsUUID() leadId!:string; @IsString() title!:string; @IsOptional() @IsString() dueAt?:string; @IsOptional() @IsUUID() assignedUserId?:string; }
class ActivityCompleteDto { @IsOptional() completed?:boolean; }
class OpportunityDto { @IsString() stage!:string; @Type(()=>Number) @IsNumber({maxDecimalPlaces:2}) @Min(0) amount!:number; }
class RolesDto { @IsArray() @IsString({each:true}) roles!:string[]; }
class CartDto { @IsArray() @ValidateNested({each:true}) @Type(()=>CheckoutItem) items!:CheckoutItem[]; }

@Controller()
export class CommerceController {
  constructor(private readonly commerce: CommerceService) {}
  @Get("health") health() { return this.commerce.health(); }
  @Get("categories") categories() { return this.commerce.categories(); }
  @Get("products") products(@Query("search") search?: string,@Query("category") category?: string,@Query("slug") slug?: string) { return this.commerce.products({search,category,slug}); }
  @Post("auth/register") async register(@Body() body:RegisterDto,@Res({passthrough:true}) response:Response) { const result=await this.commerce.register(body); this.setCookie(response,result.token); return result.user; }
  @Post("auth/login") async login(@Body() body:LoginDto,@Req() request:Request,@Res({passthrough:true}) response:Response) { const result=await this.commerce.login(body,request.ip??"unknown"); this.setCookie(response,result.token); return result.user; }
  @Post("auth/logout") async logout(@Headers("cookie") cookie:string|undefined,@Res({passthrough:true}) response:Response) { await this.commerce.logout(cookie); response.setHeader("Set-Cookie","riwaq_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0"); return {ok:true}; }
  @Get("auth/me") me(@Headers("cookie") cookie:string|undefined) { return this.commerce.session(cookie); }
  @Get("account/orders") ordersForCustomer(@Headers("cookie") cookie:string|undefined) { return this.commerce.customerOrders(cookie); }
  @Get("account/orders/:id") oneOrderForCustomer(@Headers("cookie") cookie:string|undefined,@Param("id") id:string) { return this.commerce.customerOrders(cookie,id); }
  @Get("account/wishlist") wishlist(@Headers("cookie") cookie:string|undefined) { return this.commerce.wishlist(cookie); }
  @Post("account/wishlist/:variantId") toggleWishlist(@Headers("cookie") cookie:string|undefined,@Param("variantId") variantId:string) { return this.commerce.toggleWishlist(cookie,variantId); }
  @Get("cart") cart(@Headers("cookie") cookie?:string) { return this.commerce.cart(cookie); }
  @Put("cart") saveCart(@Headers("cookie") cookie:string|undefined,@Body() body:CartDto) { return this.commerce.saveCart(cookie,body.items); }
  @Post("orders/checkout") async checkout(@Body() body: CheckoutDto,@Headers("cookie") cookie?:string) { const user=await this.commerce.session(cookie); return this.commerce.checkout({...body,customerId:user?.customer_id??null}); }
  @Post("coupons/validate") async validateCoupon(@Body() body:CouponPreviewDto,@Headers("cookie") cookie?:string) { const user=await this.commerce.session(cookie); return this.commerce.previewCoupon(body,user?.customer_id??null); }
  @Get("admin/overview") async overview(@Headers("x-admin-key") key?: string,@Headers("cookie") cookie?:string) { return this.commerce.adminOverview(key,await this.authorize(key,cookie,["admin","manager"])); }
  @Get("admin/orders") async orders(@Headers("x-admin-key") key?: string,@Headers("cookie") cookie?:string) { return this.commerce.adminOrders(key,await this.authorize(key,cookie,["admin","manager","sales","support"])); }
  @Get("admin/products") async adminProducts(@Headers("x-admin-key") key?: string,@Headers("cookie") cookie?:string) { return this.commerce.adminProducts(key,await this.authorize(key,cookie,["admin","manager","inventory"])); }
  @Get("admin/categories") async adminCategories(@Headers("x-admin-key") key?:string,@Headers("cookie") cookie?:string) { return this.commerce.adminCategories(key,await this.authorize(key,cookie,["admin","manager"])); }
  @Post("admin/categories") async createCategory(@Headers("x-admin-key") key:string|undefined,@Headers("cookie") cookie:string|undefined,@Body() body:CategoryDto) { return this.commerce.saveCategory(key,body,await this.authorize(key,cookie,["admin","manager"])); }
  @Patch("admin/categories/:id") async editCategory(@Headers("x-admin-key") key:string|undefined,@Headers("cookie") cookie:string|undefined,@Param("id") id:string,@Body() body:CategoryDto) { return this.commerce.saveCategory(key,body,await this.authorize(key,cookie,["admin","manager"]),id); }
  @Get("admin/coupons") async coupons(@Headers("x-admin-key") key?:string,@Headers("cookie") cookie?:string) { return this.commerce.adminCoupons(key,await this.authorize(key,cookie,["admin","manager"])); }
  @Post("admin/coupons") async createCoupon(@Headers("x-admin-key") key:string|undefined,@Headers("cookie") cookie:string|undefined,@Body() body:CouponDto) { return this.commerce.saveCoupon(key,body,await this.authorize(key,cookie,["admin","manager"])); }
  @Patch("admin/coupons/:id") async editCoupon(@Headers("x-admin-key") key:string|undefined,@Headers("cookie") cookie:string|undefined,@Param("id") id:string,@Body() body:CouponDto) { return this.commerce.saveCoupon(key,body,await this.authorize(key,cookie,["admin","manager"]),id); }
  @Get("admin/reports") async reports(@Headers("x-admin-key") key?:string,@Headers("cookie") cookie?:string) { return this.commerce.adminReports(key,await this.authorize(key,cookie,["admin","manager"])); }
  @Post("admin/products") async createProduct(@Headers("x-admin-key") key:string|undefined,@Headers("cookie") cookie:string|undefined,@Body() body:CreateProductDto) { return this.commerce.createProduct(key,body,await this.authorize(key,cookie,["admin","manager"])); }
  @Patch("admin/products/:variantId") async editProduct(@Headers("x-admin-key") key:string|undefined,@Headers("cookie") cookie:string|undefined,@Param("variantId") id:string,@Body() body:ProductPriceDto) { return this.commerce.updateProduct(key,id,body.price,await this.authorize(key,cookie,["admin","manager"])); }
  @Get("admin/customers") async customers(@Headers("x-admin-key") key?: string,@Headers("cookie") cookie?:string) { const u=await this.context(key,cookie,["admin","manager","support","sales"]);return this.commerce.customers(key,!!u.role,u.userId); }
  @Get("admin/crm") async crm(@Headers("x-admin-key") key?: string,@Headers("cookie") cookie?:string) { const u=await this.context(key,cookie,["admin","manager","sales"]);return this.commerce.crm(key,!!u.role,u.userId); }
  @Post("admin/crm/leads") async createLead(@Headers("x-admin-key") key:string|undefined,@Headers("cookie") cookie:string|undefined,@Body() body:LeadDto) { const u=await this.context(key,cookie,["admin","manager","sales"]);return this.commerce.createLead(key,body,!!u.role,u.userId); }
  @Patch("admin/crm/opportunities/:id") async updateOpportunity(@Headers("x-admin-key") key:string|undefined,@Headers("cookie") cookie:string|undefined,@Param("id") id:string,@Body() body:OpportunityDto) { const u=await this.context(key,cookie,["admin","manager","sales"]);return this.commerce.updateOpportunity(key,id,body,!!u.role,u.userId); }
  @Patch("admin/crm/leads/:id") async patchLead(@Headers("x-admin-key") key:string|undefined,@Headers("cookie") cookie:string|undefined,@Param("id") id:string,@Body() body:LeadUpdateDto) { const u=await this.context(key,cookie,["admin","manager","sales"]);return this.commerce.updateLead(key,id,body,!!u.role,u.userId); }
  @Get("admin/crm/activities") async activities(@Headers("x-admin-key") key?:string,@Headers("cookie") cookie?:string) { const u=await this.context(key,cookie,["admin","manager","sales"]);return this.commerce.activities(key,!!u.role,u.userId); }
  @Post("admin/crm/activities") async addActivity(@Headers("x-admin-key") key:string|undefined,@Headers("cookie") cookie:string|undefined,@Body() body:ActivityDto) { const u=await this.context(key,cookie,["admin","manager","sales"]);return this.commerce.createActivity(key,body,!!u.role,u.userId); }
  @Patch("admin/crm/activities/:id") async patchActivity(@Headers("x-admin-key") key:string|undefined,@Headers("cookie") cookie:string|undefined,@Param("id") id:string,@Body() body:ActivityCompleteDto) { const u=await this.context(key,cookie,["admin","manager","sales"]);return this.commerce.completeActivity(key,id,body.completed!==false,!!u.role,u.userId); }
  @Get("admin/inventory") async inventory(@Headers("x-admin-key") key?: string,@Headers("cookie") cookie?:string) { return this.commerce.inventory(key,await this.authorize(key,cookie,["admin","manager","inventory"])); }
  @Get("admin/inventory/movements") async movements(@Headers("x-admin-key") key?: string,@Headers("cookie") cookie?:string) { return this.commerce.stockMovements(key,await this.authorize(key,cookie,["admin","manager","inventory"])); }
  @Get("admin/staff") async staff(@Headers("x-admin-key") key?: string,@Headers("cookie") cookie?:string) { return this.commerce.staff(key,await this.authorize(key,cookie,["admin"])); }
  @Patch("admin/staff/:id/roles") async assignRoles(@Headers("x-admin-key") key:string|undefined,@Headers("cookie") cookie:string|undefined,@Param("id") id:string,@Body() body:RolesDto) { return this.commerce.assignRoles(key,id,body.roles,await this.authorize(key,cookie,["admin"])); }
  @Post("admin/inventory/adjust") async adjust(@Headers("x-admin-key") key: string | undefined,@Headers("cookie") cookie:string|undefined,@Body() body: AdjustDto) { return this.commerce.adjustStock(key,body,await this.authorize(key,cookie,["admin","manager","inventory"])); }
  @Patch("admin/orders/:id") async updateOrder(@Headers("x-admin-key") key: string | undefined,@Headers("cookie") cookie:string|undefined,@Param("id") id: string,@Body() body: OrderStatusDto) { return this.commerce.updateOrder(key,id,body.status,await this.authorize(key,cookie,["admin","manager","sales"])); }
  private async authorize(key:string|undefined,cookie:string|undefined,allowed:string[]) { if(key) return false; const user=await this.commerce.session(cookie); if(!user||!user.roles?.some((role:string)=>allowed.includes(role))) throw new ForbiddenException("ليس لديك صلاحية لهذا الإجراء."); return true; }
  private async context(key:string|undefined,cookie:string|undefined,allowed:string[]) { if(key)return {role:"admin",userId:null as string|null};const user=await this.commerce.session(cookie);if(!user||!user.roles?.some((r:string)=>allowed.includes(r)))throw new ForbiddenException();const sales=user.roles.includes("sales")&&!user.roles.some((r:string)=>["admin","manager"].includes(r));return {role:sales?"sales":"staff",userId:sales?user.id as string:null}; }
  private setCookie(response:Response,token:string) { const secure=process.env.NODE_ENV==="production"?"; Secure":""; response.setHeader("Set-Cookie",`riwaq_session=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=2592000${secure}`); }
}
