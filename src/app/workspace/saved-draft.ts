export type SavedDraft = {message:string; amount:string; recipient:string};
export type SaveDraftResult = {ok:true} | {ok:false; message:string};
export type SaveDraftAction = (propertyKey:string, draft:SavedDraft) => Promise<SaveDraftResult>;

export function parseDraft(raw: unknown): SavedDraft | null {
  if (!raw || typeof raw !== "object") return null;
  const { message, amount, recipient } = raw as Partial<SavedDraft>;
  if (typeof message !== "string" || !message.trim() || message.length > 4000 || message.includes("\0")) return null;
  if (typeof recipient !== "string" || recipient.length > 160 || recipient.includes("\0")) return null;
  if (typeof amount !== "string" || !/^(?:\d{0,12})(?:\.\d{0,2})?$/.test(amount) || (amount !== "" && !Number.isFinite(Number(amount)))) return null;
  return { message, amount, recipient };
}
