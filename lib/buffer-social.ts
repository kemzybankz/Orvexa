import "server-only";
export type BufferChannel = { id: string; name: string; service: string };
async function request<T>(query: string, variables: Record<string, unknown> = {}): Promise<T> {
  const key = process.env.BUFFER_API_KEY;
  if (!key) throw new Error("Buffer not configured");
  const res = await fetch("https://api.buffer.com", { method: "POST", cache: "no-store", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" }, body: JSON.stringify({query,variables}), signal: AbortSignal.timeout(15000) });
  const result = await res.json();
  if (!res.ok || result.errors || !result.data) throw new Error("Buffer request failed");
  return result.data as T;
}
export async function getBufferChannels(): Promise<BufferChannel[]> {
  const data = await request<{account:{organizations:{id:string}[]}}>(`query { account { organizations { id } } }`);
  const channels: BufferChannel[] = [];
  for (const org of data.account.organizations) {
    const response = await request<{channels:BufferChannel[]}>(`query { channels(input:{organizationId:${JSON.stringify(org.id)}}) { id name service } }`);
    channels.push(...response.channels.filter(c => ["twitter","x","linkedin"].includes(c.service.toLowerCase())));
  }
  return channels;
}
export function channelPlatform(channel: BufferChannel) { return channel.service.toLowerCase() === "linkedin" ? "linkedin" : "x"; }
export async function scheduleBufferPost(channelId:string,text:string,dueAt:string) {
  const result = await request<{createPost:{post?:{id:string;dueAt:string|null};message?:string}}>(`mutation Create($input: CreatePostInput!) { createPost(input:$input) { ... on PostActionSuccess { post { id dueAt } } ... on MutationError { message } } }`, {input:{channelId,text,dueAt,mode:"customScheduled",schedulingType:"automatic",assets:[],needsApproval:false,saveToDraft:false}});
  if (!result.createPost.post?.id) throw new Error("Buffer did not confirm creation");
  return result.createPost.post;
}
