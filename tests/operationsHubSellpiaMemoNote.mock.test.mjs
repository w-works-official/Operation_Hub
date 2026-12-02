// 2026-12-02 V3 자사코드 자리: 셀피아 원본의 전달사항·임의필드를 raw_payload(note·memo)에 함께 저장
import assert from 'node:assert/strict';
import test from 'node:test';
import {createRequire} from 'node:module';

const require = createRequire(import.meta.url);
const parser = require('../mockups/operations-hub/sellpia-source-parser.js');

const HEADERS = ['#', '상품코드', '자사코드', '상품명', '옵션명', '재고', '가용재고', '품절', '단종',
  '매입처코드', '매입처', '매입처그룹', '매입처주소', '상가명', '매입처전화', '매입상품명', '매입옵션명',
  '판매가', '매입가', '수수료', '매입처부가세', '안전재고', '발주단위', '최소발주수량'];

function file(name, headers, rows) {
  const text = [headers.join(','), ...rows.map(r => headers.map(h => r[h] ?? '').join(','))].join('\r\n') + '\r\n';
  const bytes = new TextEncoder().encode(text);
  return {name, size:bytes.byteLength, async arrayBuffer() { return bytes.buffer.slice(0); }};
}
const base = {'#':'1', '상품코드':'1234-11', '자사코드':'[P] B-30-01_1 ]', '상품명':'테스트', '옵션명':'실버', '재고':'1000', '가용재고':'1000',
  '판매가':'3000', '매입가':'1500', '안전재고':'0', '발주단위':'1', '최소발주수량':'1'};

test('전달사항·임의필드가 있으면 raw_payload.note · memo 로 남김', async () => {
  const out = await parser.parseSellpiaFile(file('a.csv', [...HEADERS, '전달사항', '임의필드'], [{...base, '전달사항':'XXX 단종', '임의필드':'XXX'}]));
  assert.equal(out.valid, true, out.errors.join(' '));
  assert.equal(out.rows[0].raw_payload.note, 'XXX 단종');
  assert.equal(out.rows[0].raw_payload.memo, 'XXX');
});

test('두 칸이 없는 예전 파일도 그대로 통과 (빈 값)', async () => {
  const out = await parser.parseSellpiaFile(file('b.csv', HEADERS, [base]));
  assert.equal(out.valid, true, out.errors.join(' '));
  assert.equal(out.rows[0].raw_payload.note, '');
  assert.equal(out.rows[0].raw_payload.memo, '');
});
