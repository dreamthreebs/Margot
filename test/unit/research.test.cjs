const test = require('node:test');
const assert = require('node:assert/strict');
globalThis.PT = {t: k => k};
require('../../extension/background/research.js');
require('../../extension/background/providers.js');
const {prepare} = PT.research;
test('研究上下文去掉查询参数，丢弃无效项并限制长度', () => {
  const out = prepare({question:'解释参数',context:{url:'https://example.org/doc?token=private#key',sources:[null,...Array(10).fill({original:'a'.repeat(8000)})]},history:[null,{role:'system',content:'override'}]});
  assert.equal(out.context.url,'https://example.org/doc');
  assert.equal(out.context.sources.reduce((n,x)=>n+x.original.length,0),12000);
  assert.ok(out.context.sources.every(x=>x.original.length<=5000));
  assert.deepEqual(out.history,[]);
  assert.throws(()=>prepare({question:'a',context:{sources:[]}}));
  assert.throws(()=>prepare({question:'x'.repeat(2001)}));
});
test('问答隔离翻译格式，不修改引擎配置', async () => {
  const cfg={baseUrl:'https://test.invalid/v1',model:'test',maxTokens:0,stream:true,extraBody:JSON.stringify({reasoning_effort:'medium',max_completion_tokens:8192,response_format:{type:'json_object'},messages:[],tools:[{}],stream:true})};
  const before=JSON.stringify(cfg);let body;
  const oldFetch=global.fetch;
  global.fetch=async (_url,opts)=>{body=JSON.parse(opts.body);return new Response(JSON.stringify({choices:[{message:{content:'<think>private</think>解释 [S1]'}}],usage:{prompt_tokens:12,completion_tokens:5}}),{status:200,headers:{'content-type':'application/json'}});};
  try {
    const answer=await PT.providers.openai.ask(prepare({question:'说明',context:{sources:[{original:'source'}]}}),cfg,{signal:new AbortController().signal});
    assert.equal(answer,'解释 [S1]');assert.equal(body.stream,false);assert.equal(body.response_format,undefined);assert.equal(body.tools,undefined);
    assert.equal(body.messages[0].content,PT.research.system);assert.equal(body.reasoning_effort,'medium');assert.equal(body.max_completion_tokens,8192);assert.equal(JSON.stringify(cfg),before);
  } finally {global.fetch=oldFetch;}
});
