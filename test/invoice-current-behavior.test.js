'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const pricing = require('../lib/pricing');
const invoice = require('../lib/invoice');
const reports = require('../lib/reports');

function orderWithGroundnutOil() {
  const items = [
    {
      id: 5,
      sku: 'OIL-002',
      name: 'Cold-Pressed Groundnut Oil 5L',
      hsn: '1508',
      price: 1120,
      qty: 2
    }
  ];
  const totals = pricing.computeTotals(items, 'SAVE10');

  return {
    id: 1004,
    date: '30/01/2022',
    customer: 'Kalyani Foods (Wholesale)',
    coupon: 'SAVE10',
    status: 'completed',
    items,
    subtotal: totals.subtotal,
    discount: totals.discount,
    tax: totals.tax,
    total: totals.total
  };
}

test('CURRENT BEHAVIOUR: order pricing applies the HSN rate and caps SAVE10 discount', () => {
  const order = orderWithGroundnutOil();

  assert.equal(order.subtotal, 2240);
  assert.equal(order.discount, 150);
  assert.equal(order.tax, 104.5);
  assert.equal(order.total, 2194.5);
});

test('invoice figures use the HSN rate and capped coupon discount recorded by order pricing', () => {
  const order = orderWithGroundnutOil();
  const figures = invoice.computeInvoiceFigures(order);

  assert.equal(figures.subtotal, order.subtotal);
  assert.equal(figures.rows[0].gstPercent, 5);
  assert.equal(figures.rows[0].lineTax, 104.5);
  assert.equal(figures.tax, order.tax);
  assert.equal(figures.cgst, 52.25);
  assert.equal(figures.sgst, 52.25);
  assert.equal(figures.discount, order.discount);
  assert.equal(figures.total, order.total);
});

test('invoice aggregates prorated discounts and GST across multiple HSN slabs', () => {
  const items = [
    { id: 1, name: 'Rice', sku: 'GRN-001', hsn: '1006', price: 640, qty: 1 },
    { id: 8, name: 'Tea', sku: 'BEV-001', hsn: '0902', price: 140, qty: 1 }
  ];
  const billed = pricing.computeTotals(items, 'SAVE10');
  const figures = invoice.computeInvoiceFigures({ items, coupon: 'SAVE10' });

  assert.deepEqual(figures.rows.map(row => row.gstPercent), [5, 18]);
  assert.deepEqual(figures.rows.map(row => row.lineTax), [28.8, 22.68]);
  assert.equal(figures.subtotal, billed.subtotal);
  assert.equal(figures.discount, 78);
  assert.equal(figures.tax, 51.48);
  assert.equal(figures.cgst, 25.74);
  assert.equal(figures.sgst, 25.74);
  assert.equal(figures.total, 753.48);
  assert.equal(figures.total, billed.total);
});

test('reconciliation reports matching invoice and billed totals and GST', () => {
  const order = orderWithGroundnutOil();
  const result = reports.getGstReconciliation({ orders: [order] });

  assert.equal(result.totalChecked, 1);
  assert.equal(result.mismatchCount, 0);
  assert.equal(result.totalDelta, 0);
  assert.deepEqual(result.rows[0], {
    orderId: 1004,
    date: '30/01/2022',
    customer: 'Kalyani Foods (Wholesale)',
    coupon: 'SAVE10',
    ledgerSubtotal: 2240,
    ledgerDiscount: 150,
    ledgerTax: 104.5,
    ledgerTotal: 2194.5,
    invoiceDiscount: 150,
    invoiceTax: 104.5,
    invoiceTotal: 2194.5,
    delta: 0,
    matched: true
  });
});

test('printable invoice omits the reconciliation notice when invoice figures match billed figures', () => {
  const html = invoice.render(orderWithGroundnutOil());

  assert.match(html, /Invoice Total<\/td><td class="r">₹2194\.50/);
  assert.doesNotMatch(html, /Accountant Reconciliation Notice/);
});
