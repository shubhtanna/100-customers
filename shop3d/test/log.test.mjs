import test from 'node:test';import assert from 'node:assert/strict';import {createRequire} from 'node:module';
const {host,record}=createRequire(import.meta.url)('../log.js');
test('only a plain public host name is kept',()=>{
  assert.equal(host('https://www.Farmley.com/a?b=1'),'farmley.com');
  assert.equal(host('  Shop.in/x '),'shop.in');
  for(const x of['','localhost:3000','192.168.1.1','http://127.0.0.1','not a url','a b.com',undefined])assert.equal(host(x),'',String(x))});
test('a bad or missing database never throws and never waits long',async()=>{
  const was=process.env.MONGODB_URI;process.env.MONGODB_URI='mongodb://127.0.0.1:1/x?serverSelectionTimeoutMS=500';
  const t=Date.now();await record('farmley.com');await record('');assert.ok(Date.now()-t<6000);
  if(was===undefined)delete process.env.MONGODB_URI;else process.env.MONGODB_URI=was});
