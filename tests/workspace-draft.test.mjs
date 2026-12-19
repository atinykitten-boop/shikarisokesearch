import test from 'node:test';
import assert from 'node:assert/strict';
import { initialDraft, reduceDraft, approvalIsCurrent, suggestedText } from '../src/app/workspace/draft.ts';
const saved = reduceDraft({...initialDraft,amount:'200000',message:suggestedText('200000')},{type:'approve'});
test('a complete draft can receive a local practice approval', () => assert.equal(approvalIsCurrent(saved),true));
for (const [field,value] of [['amount','210000'],['message','New terms'],['recipient','Different person']]) {
 test('changing '+field+' invalidates the approval even if changed back',()=> {
  const edited=reduceDraft(saved,{type:'edit',field,value});
  assert.equal(approvalIsCurrent(edited),false);
  assert.equal(approvalIsCurrent(reduceDraft(edited,{type:'edit',field,value:saved[field]})),false);
 });
}
test('manual takeover clears approval',()=> {
 const manual=reduceDraft(saved,{type:'takeover'});
 assert.equal(manual.manual,true);
 assert.equal(approvalIsCurrent(manual),false);
});
test('an empty draft cannot receive approval',()=>assert.equal(approvalIsCurrent(reduceDraft(initialDraft,{type:'approve'})),false));
