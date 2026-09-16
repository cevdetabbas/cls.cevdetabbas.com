import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const html = fs.readFileSync('htdocs/index.html', 'utf8');
const data = fs.readFileSync('htdocs/class-transitions.js', 'utf8');
const classMap = html.match(/    const classMap = \{[\s\S]*?\n    \};/)[0];
const functions = ['getPeriodNumber', 'getAssignmentCode', 'getClassLabel', 'getStudentClassContext'].map(name => {
  const match = html.match(new RegExp('    function ' + name + '\\([^]*?\\n    \\}'));
  assert.ok(match, name);
  return match[0];
}).join('\n');
const context = vm.createContext({});
vm.runInContext(data + '\n' + classMap + '\n' + functions, context);
const lookup = (day, period, type = 'class') =>
  vm.runInContext('getStudentClassContext(' + day + ', {name:"Period ' + period + '",type:"' + type + '"})', context);

let mapped = 0;
for (let day = 1; day <= 5; day++) {
  for (let period = 1; period <= (day === 5 ? 7 : 9); period++) {
    const item = lookup(day, period);
    if (!item) continue;
    mapped++;
    assert.ok(item.previous.length > 0);
    assert.equal(item.previous.length, item.next.length);
    for (const entry of item.previous) assert.ok(entry.subject || period === 1);
    for (const entry of item.next) assert.ok(entry.subject || period === (day === 5 ? 7 : 9));
  }
}
assert.equal(mapped, 28);
assert.equal(lookup(2, 2).previous[0].subject, 'Math');
assert.equal(lookup(2, 2).next[0].subject, 'Art');
assert.equal(lookup(3, 2).next[0].subject, 'Math Lab');
assert.equal(lookup(2, 3).previous[0].className, '1A');
assert.equal(lookup(2, 3).previous[0].subject, 'TECH');
assert.equal(lookup(2, 3).previous[1].className, '1B');
assert.equal(lookup(2, 3).previous[1].subject, 'Math Lab');
assert.equal(lookup(1, 1).previous[0].subject, null);
assert.equal(lookup(1, 1).next[0].subject, 'STEM');
assert.equal(lookup(1, 1).next[1].subject, 'Social Studies');
assert.equal(lookup(2, 9).next[0].subject, null);
assert.equal(lookup(3, 9).previous[0].className, 'PKA');
assert.equal(lookup(3, 9).previous[0].subject, 'Math');
assert.equal(lookup(4, 9).previous[0].className, 'PKB');
assert.equal(lookup(5, 6).next[0].subject, 'ELA Lab - Llanes');
assert.equal(lookup(5, 7).previous[0].subject, 'ELA');
assert.equal(lookup(5, 7).next[0].subject, null);
assert.equal(lookup(2, 1), null); // Planning
assert.equal(lookup(2, 4), null); // Staff lunch
assert.equal(lookup(5, 1), null); // GT is not a homeroom in the source
assert.equal(lookup(2, 2, 'duty'), null);
assert.equal(lookup(0, 2), null);
vm.runInContext('classMap[2][2] = "3A Tech"', context);
assert.equal(lookup(2, 2), null); // Never attach stale data to a new assignment
console.log('Class context OK: 28 assignments, all weekdays, combined groups, PreK, day boundaries, and stale mappings.');