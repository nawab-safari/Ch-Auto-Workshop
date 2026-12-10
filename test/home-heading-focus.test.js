import test from 'node:test';
import assert from 'node:assert/strict';
import {createHeadingFocusTransfer} from '../src/home-heading-focus.js';

function setup(){
  const body={},root={},frames=new Map();let id=0;
  const doc={body,documentElement:root,activeElement:body,defaultView:{requestAnimationFrame:fn=>{frames.set(++id,fn);return id;},cancelAnimationFrame:key=>frames.delete(key)}};
  return {doc,flush:()=>{for(const fn of [...frames.values()])fn();frames.clear();}};
}
test('focus follows the removed homepage fallback heading after scene pinning, without scrolling',()=>{
  const {doc,flush}=setup(),first={},calls=[];const next={isConnected:true,focus:options=>calls.push(options)};
  const ref=createHeadingFocusTransfer(doc);ref(first);doc.activeElement=first;ref(null);doc.activeElement=doc.body;ref(next);flush();
  assert.deepEqual(calls,[{preventScroll:true}]);
});
test('the loaded heading never steals focus when the visitor moved elsewhere',()=>{
  const {doc,flush}=setup(),first={},button={},calls=[];const next={isConnected:true,focus:options=>calls.push(options)};
  const ref=createHeadingFocusTransfer(doc);ref(first);doc.activeElement=first;ref(null);doc.activeElement=button;ref(next);flush();
  assert.deepEqual(calls,[]);
});
test('an unfocused fallback does not focus the loaded heading',()=>{
  const {doc,flush}=setup(),calls=[];
  const ref=createHeadingFocusTransfer(doc);ref({});ref(null);ref({isConnected:true,focus:()=>calls.push(true)});flush();
  assert.deepEqual(calls,[]);
});
test('unmount cancels a pending focus transfer',()=>{
  const {doc,flush}=setup(),first={},calls=[];const next={isConnected:true,focus:()=>calls.push(true)};
  const ref=createHeadingFocusTransfer(doc);ref(first);doc.activeElement=first;ref(null);doc.activeElement=doc.body;ref(next);ref(null);flush();
  assert.deepEqual(calls,[]);
});
