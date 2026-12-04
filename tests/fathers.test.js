const test=require('node:test');const assert=require('node:assert/strict');const {handler}=require('../netlify/functions/fathers');
test('non-POST rejected',async()=>assert.equal((await handler({httpMethod:'GET'})).statusCode,405));
test('malformed JSON rejected',async()=>assert.equal((await handler({httpMethod:'POST',body:'{' })).statusCode,400));
test('null body rejected',async()=>assert.equal((await handler({httpMethod:'POST',body:'null'})).statusCode,400));
test('null message rejected',async()=>assert.equal((await handler({httpMethod:'POST',body:JSON.stringify({messages:[null]})})).statusCode,400));
test('anonymous AI rejected',async()=>assert.equal((await handler({httpMethod:'POST',body:JSON.stringify({messages:[{role:'user',content:'Sonship?'}]})})).statusCode,401));
