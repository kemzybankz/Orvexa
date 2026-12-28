import assert from "node:assert/strict";
import ts from "typescript";
import {readFileSync} from "node:fs";
function load(file) {
 const source=ts.transpile(readFileSync(new URL(file,import.meta.url),"utf8"),{module:ts.ModuleKind.CommonJS});
 const compiled={exports:{}};new Function("module","exports",source)(compiled,compiled.exports);return compiled.exports;
}
const m=load("../lib/tool-math.ts");
const {tools}=load("../lib/tool-catalog.ts");
assert.equal(tools.length,10);
assert.equal(new Set(tools.map(t=>t.slug)).size,10);
for(const t of tools) {assert.ok(t.steps.length>=3&&t.description&&t.example&&t.limits);assert.match(t.slug,/^[a-z0-9-]+$/);}
assert.equal(m.dataGB([60,60],[500,100],30),18);
assert.equal(m.dataGB([0,0],[100,100],30),0);
assert.equal(m.classification(80,20,40,860).precision,.8);
assert.equal(m.classification(80,20,40,860).recall,2/3);
assert.deepEqual(m.classification(0,0,0,0),{accuracy:null,precision:null,recall:null,f1:null});
assert.equal(m.reorderPoint(8,5,12),52);
assert.equal(m.reorderPoint(1.5,3,0),5);
assert.deepEqual(m.invoice(3,2000,10,5),{subtotal:6000,deducted:600,net:5400,added:270,total:5670});
assert.deepEqual(m.studyPlan(125,25,5),{count:4,breaks:15,focusMinutes:100,remaining:10});
assert.deepEqual(m.studyPlan(10,25,5),{count:0,breaks:0,focusMinutes:0,remaining:10});
assert.equal(m.valid([0,12,1.2]),true);
assert.equal(m.valid([0,NaN]),false);
assert.equal(m.valid([-1,1]),false);
console.log("PASS: 10 unique catalog records and 13 calculation/validation assertions");
