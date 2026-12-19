export type Draft = { amount:string; recipient:string; message:string; approved: string|null; manual:boolean };
type Editable = "amount"|"recipient"|"message";
type Action = {type:"edit";field:Editable;value:string}|{type:"approve"}|{type:"takeover"};
export const initialDraft:Draft = {amount:"",recipient:"Practice Seller",message:"",approved:null,manual:false};
function snapshot(d:Draft) {return JSON.stringify([d.amount,d.recipient,d.message]);}
function valid(d:Draft) {return Number.isFinite(Number(d.amount))&&Number(d.amount)>0&&Boolean(d.recipient.trim()&&d.message.trim());}
export function reduceDraft(d:Draft,a:Action):Draft {
  if(a.type==="takeover") return {...d,manual:true,approved:null};
  if(a.type==="edit") return d[a.field]===a.value?d:{...d,[a.field]:a.value,approved:null};
  return valid(d)?{...d,approved:snapshot(d)}:d;
}
export function approvalIsCurrent(d:Draft):boolean {return valid(d)&&d.approved===snapshot(d);}
export function suggestedText(raw:string, property = "sample duplex"):string {
  const n=Number(raw);
  if(!Number.isFinite(n)||n<=0)return "";
  return "Practice only. Would you be open to discussing "+n.toLocaleString("en-US",{style:"currency",currency:"USD"})+` in cash for the ${property}, subject to further review?`;
}
