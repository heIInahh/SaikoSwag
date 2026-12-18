// Run against a local instance started with npm start. Test data is cleaned up.
require('dotenv').config();
const assert = require('node:assert/strict');
const pool = require('../db');
const base = 'http://127.0.0.1:' + (process.env.PORT || 3000);
const send = (path, method, body) => fetch(base + path, {
  method, ...(body ? { headers: {'Content-Type':'application/json'}, body:JSON.stringify(body) } : {})
});
async function run() {
  let productId, messageId;
  try {
    const first = await send('/api/products','GET');
    assert.equal(first.status,200); assert.ok(Array.isArray(await first.json()));
    assert.equal((await send('/api/products','POST',{})).status,400);
    assert.equal((await send('/api/messages','POST',{})).status,400);
    const product = await send('/api/products','POST',{
      name:'Smoke test product',category:'Футболки',description:'Temporary local test',price:12345,image:'tshirt.png'
    });
    assert.equal(product.status,201); productId = (await product.json()).id;
    assert.ok((await (await send('/api/products','GET')).json()).some(p => p.id===productId));
    const message = await send('/api/messages','POST',{
      name:'Smoke test',email:'smoke@example.com',topic:'Другое',message:"Temporary test: quote ' safely saved"
    });
    assert.equal(message.status,201); messageId = (await message.json()).id;
    const messages=await send('/api/messages','GET');
    assert.equal(messages.status,200); assert.ok((await messages.json()).some(m=>m.id===messageId));
    assert.equal((await send('/api/products/'+productId,'DELETE')).status,204);
    assert.equal((await send('/api/products/'+productId,'DELETE')).status,404);
    assert.equal((await send('/.env','GET')).status,404);
    assert.equal((await send('/database/schema.sql','GET')).status,404);
    console.log('PASS: five routes, validation, delete, database reads, private files.');
  } finally {
    if (messageId) await pool.query('DELETE FROM requests WHERE id=$1',[messageId]);
    if (productId) await pool.query('DELETE FROM items WHERE id=$1',[productId]);
    await pool.end();
  }
}
run().catch(error=>{console.error(error); process.exitCode=1});
