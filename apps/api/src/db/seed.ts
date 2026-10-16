import { pool } from "./pool";

async function seed() {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query(`
      INSERT INTO categories (slug,name_ar,name_en,description_ar,position) VALUES
      ('ceramics','فخار وسيراميك','Ceramics','قطع يومية تحمل أثر الصنعة اليدوية',1),
      ('lighting','إضاءة','Lighting','ضوء هادئ ومواد طبيعية',2),
      ('textiles','منسوجات','Textiles','ملمس طبيعي للبيت',3),
      ('living','تفاصيل المعيشة','Living','قطع مختارة للمساحات الهادئة',4)
      ON CONFLICT (slug) DO NOTHING`);
    const items = [
      ["cup-samar","كوب سَمَر","Samar Stoneware Cup","ceramics",95,"خزف حجري · قطعتان","photo-1495474472287-4d71bcdd2085",32],
      ["vase-tin","مزهرية طين","Clay Form Vase","ceramics",185,"قطعة مصنوعة يدويًا","photo-1578749556568-bc2c40e68b61",18],
      ["lamp-mihad","مصباح مِهاد","Mihad Table Lamp","lighting",390,"خشب بلوط · قماش كتاني","photo-1507473885765-e6ed057f782c",12],
      ["cover-nasj","غطاء نَسج","Nasj Linen Throw","textiles",260,"قطن طبيعي · لون رملي","photo-1600210492486-724fe5c67fb0",24],
      ["tray-rawnaq","صينية رونق","Rawnaq Serving Tray","living",145,"خشب طبيعي · تشطيب مطفي","photo-1603199506016-b9a594b593c0",16],
      ["bowl-safa","وعاء صفا","Safa Serving Bowl","ceramics",125,"خزف حجري مطفي","photo-1576021182211-9ea8dced3690",22],
      ["cushion-sukun","وسادة سكون","Sukun Cushion","textiles",175,"كتان قطني · حشوة ناعمة","photo-1584100936595-c0654b55a2e2",15],
      ["incense-athar","مبخرة أثر","Athar Incense Holder","living",110,"فخار يدوي · لون ترابي","photo-1603006905003-be475563bc59",20],
    ] as const;
    for (const [slug, ar, en, category, price, description, image, stock] of items) {
      const result = await client.query("SELECT id FROM categories WHERE slug=$1", [category]);
      const p = await client.query(`INSERT INTO products(category_id,slug,title_ar,title_en,description_ar,published_at) VALUES($1,$2,$3,$4,$5,now()) ON CONFLICT(slug) DO UPDATE SET title_ar=excluded.title_ar RETURNING id`, [result.rows[0].id, slug, ar, en, description]);
      const v = await client.query(`INSERT INTO variants(product_id,sku,label_ar,price,currency) VALUES($1,$2,'المقاس الأساسي',$3,'SAR') ON CONFLICT(sku) DO UPDATE SET price=excluded.price RETURNING id`, [p.rows[0].id, `RIW-${slug.toUpperCase()}`, price]);
      await client.query("INSERT INTO product_images(product_id,url,alt_ar,position) VALUES($1,$2,$3,0) ON CONFLICT(product_id,position) DO UPDATE SET url=excluded.url,alt_ar=excluded.alt_ar", [p.rows[0].id, `https://images.unsplash.com/${image}?auto=format&fit=crop&w=900&q=85`, ar]);
      const inv = await client.query("INSERT INTO inventory(variant_id,on_hand) VALUES($1,$2) ON CONFLICT(variant_id) DO NOTHING RETURNING variant_id", [v.rows[0].id, stock]);
      if (inv.rowCount) await client.query("INSERT INTO stock_movements(variant_id,signed_quantity,reason,note) VALUES($1,$2,'seed','Initial synthetic demo inventory')", [v.rows[0].id, stock]);
    }
    for (const [code, label, position] of [["new","جديد",1],["qualified","مؤهل",2],["proposal","عرض مرسل",3],["won","مكتسب",4],["lost","مغلق",5]] as const)
      await client.query("INSERT INTO pipeline_stages(code,label_ar,position) VALUES($1,$2,$3) ON CONFLICT(code) DO NOTHING", [code,label,position]);
    const crmSeed=await client.query("SELECT 1 FROM leads WHERE source='seed' LIMIT 1");
    if(!crmSeed.rowCount){
      for(const [name,email,title,stage,amount] of [["نورة العتيبي","lead-a@example.test","تجديد تفاصيل المنزل","qualified",2400],["ريم الحربي","lead-b@example.test","مجموعة الإضاءة","proposal",1850],["متجر هدايا تجريبي","lead-c@example.test","هدايا الشركات","new",3200]] as const){
        const lead=await client.query("INSERT INTO leads(name,email,source) VALUES($1,$2,'seed') RETURNING id",[name,email]);
        const stageRow=await client.query("SELECT id FROM pipeline_stages WHERE code=$1",[stage]);
        await client.query("INSERT INTO opportunities(lead_id,stage_id,title,amount) VALUES($1,$2,$3,$4)",[lead.rows[0].id,stageRow.rows[0].id,title,amount]);
        await client.query("INSERT INTO interactions(lead_id,channel,summary) VALUES($1,'email','Synthetic portfolio demo interaction')",[lead.rows[0].id]);
        await client.query("INSERT INTO activities(lead_id,title,due_at) VALUES($1,'Demo follow-up',now()+interval '3 days')",[lead.rows[0].id]);
      }
    }
    for(const [name,email,title,amount] of [["نورة العتيبي","lead-a@example.test","تجديد تفاصيل المنزل",2400],["ريم الحربي","lead-b@example.test","مجموعة الإضاءة",1850],["متجر هدايا تجريبي","lead-c@example.test","هدايا الشركات",3200]] as const){
      const lead=await client.query("UPDATE leads SET name=$1 WHERE email=$2 AND source='seed' RETURNING id",[name,email]);
      if(lead.rowCount)await client.query("UPDATE opportunities SET title=$2,amount=$3 WHERE lead_id=$1",[lead.rows[0].id,title,amount]);
    }
    await client.query("COMMIT");
    console.log("Synthetic catalog and stock seed applied (idempotent)");
  } catch (error) { await client.query("ROLLBACK"); throw error; }
  finally { client.release(); await pool.end(); }
}
void seed().catch((error) => { console.error(error); process.exitCode = 1; });
