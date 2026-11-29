const $ = id => document.getElementById(id);
const msg = s => $('msg').textContent = s;
const c = window.CONFIG;

const fields = {
  name: 'ชื่อรุ่น',
  brand: 'ยี่ห้อ',
  price: 'ราคาสด',
  down: 'เงินดาวน์',
  installment: 'ตารางผ่อน',
  image_url: 'URL รูปภาพ HTTPS',
  description_th: 'รายละเอียดไทย',
  description_my: 'รายละเอียดพม่า',
  gift_th: 'ของแถมไทย',
  gift_my: 'ของแถมพม่า'
};

let db, rows = [], id = null;

async function load() {
  const { data, error } = await db
    .from('products').select('*').order('name');
  if (error) throw error;
  rows = data || [];
  $('items').replaceChildren(new Option('เลือกสินค้า', ''));
  rows.forEach(p => $('items').add(new Option(p.name, p.id)));
}

function edit(p = {}) {
  id = p.id || null;
  for (const k of Object.keys(fields)) {
    $(k).value = p[k] ?? '';
  }
  $('available').value = String(p.available ?? true);
}

async function session() {
  $('login').hidden = false;
  $('panel').hidden = true;

  const { data, error } = await db.auth.getSession();
  if (error) throw error;
  if (!data.session) return;

  const { data: staff, error: staffError } = await db
    .from('staff')
    .select('user_id')
    .eq('user_id', data.session.user.id)
    .maybeSingle();

  if (staffError) {
    await db.auth.signOut();
    throw new Error('ตรวจสอบสิทธิ์ไม่ได้: ' + staffError.message);
  }

  if (!staff) {
    await db.auth.signOut();
    throw new Error('บัญชีนี้ไม่มีสิทธิ์จัดการสินค้า');
  }

  $('login').hidden = true;
  $('panel').hidden = false;
  msg('เข้าสู่ระบบสำเร็จ');
  await load();
}

async function safe(fn) {
  try {
    await fn();
  } catch (e) {
    msg('ข้อผิดพลาด: ' + (e.message || String(e)));
  }
}

safe(async () => {
  if (!c || !c.url || !c.key) {
    throw new Error('config.js ไม่ถูกต้อง');
  }

  if (!window.supabase) {
    throw new Error('โหลด Supabase ไม่สำเร็จ');
  }

  db = window.supabase.createClient(c.url, c.key);

  for (const [k, v] of Object.entries(fields)) {
    const l = document.createElement('label');
    l.textContent = v;
    const i = document.createElement('input');
    i.id = k;

    if (['price', 'down'].includes(k)) {
      i.type = 'number';
      i.min = 0;
      i.step = '0.01';
    }

    if (['name', 'brand'].includes(k)) {
      i.required = true;
    }

    l.append(i);
    $('fields').append(l);
  }

  $('signin').onclick = async () => {
    const email = $('email').value.trim();
    const password = $('password').value;

    if (!email || !password) {
      return msg('กรุณากรอกอีเมลและรหัสผ่าน');
    }

    $('signin').disabled = true;
    msg('กำลังเข้าสู่ระบบ...');

    try {
      const { error } = await db.auth.signInWithPassword({
        email, password
      });

      if (error) throw error;
      $('password').value = '';
      await session();
    } catch (e) {
      msg('เข้าสู่ระบบไม่สำเร็จ: ' + e.message);
    } finally {
      $('signin').disabled = false;
    }
  };

  $('logout').onclick = () => safe(async () => {
    const { error } = await db.auth.signOut();
    if (error) throw error;
    edit();
    await session();
    msg('ออกจากระบบแล้ว');
  });

  $('items').onchange = () => {
    edit(rows.find(p => String(p.id) === $('items').value));
  };

  $('new').onclick = () => {
    edit();
    $('items').value = '';
  };

  $('form').onsubmit = e => {
    e.preventDefault();

    safe(async () => {
      const p = {};

      for (const k of Object.keys(fields)) {
        p[k] = ['price', 'down'].includes(k)
          ? ($(k).value === '' ? null : Number($(k).value))
          : $(k).value;
      }

      p.available = $('available').value === 'true';

      const { error } = id
        ? await db.from('products').update(p).eq('id', id)
        : await db.from('products').insert(p);

      if (error) throw error;
      edit();
      await load();
      msg('บันทึกสินค้าเรียบร้อย');
    });
  };

  $('del').onclick = () => safe(async () => {
    if (!id || !confirm('ยืนยันลบสินค้า?')) return;

    const { error } = await db
      .from('products').delete().eq('id', id);

    if (error) throw error;
    edit();
    await load();
    msg('ลบสินค้าเรียบร้อย');
  });

  await session();
});
