import React from 'react'
import { PackageCheck, ArrowRightLeft } from 'lucide-react'
import { T, fmtINR, GRN_RECORDS } from '../data.js'
import { Card, Eyebrow, AgentBadge, ReasoningLine } from '../ui.jsx'

const STATUS_LABEL = {
  CLEAN: 'Clean match', SHORT_RECEIPT: 'Short receipt', PRICE_VARIANCE: 'Price variance',
  QUALITY_HOLD: 'Quality hold', NEW_VENDOR: 'New vendor',
}
const STATUS_COLOR = {
  CLEAN: T.mint, SHORT_RECEIPT: T.amber, PRICE_VARIANCE: T.claret,
  QUALITY_HOLD: T.amber, NEW_VENDOR: T.brass,
}

function money(n) {
  return '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 0 })
}

export default function InboundOpsTab() {
  const clean = GRN_RECORDS.filter(g => g.matchStatus === 'CLEAN').length
  const exceptions = GRN_RECORDS.length - clean
  const totalValue = GRN_RECORDS.reduce((s, g) => s + g.invoiceQty * g.invoiceRate, 0)
  const heldValue = GRN_RECORDS.filter(g => g.classification === 'novel')
    .reduce((s, g) => s + g.invoiceQty * g.invoiceRate, 0)

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
        <Card>
          <Eyebrow>Receipts today</Eyebrow>
          <div style={{ fontSize: 28, fontWeight: 700, fontFamily: T.serif, marginTop: 4 }}>{GRN_RECORDS.length}</div>
        </Card>
        <Card>
          <Eyebrow>Clean 3-way matches</Eyebrow>
          <div style={{ fontSize: 28, fontWeight: 700, fontFamily: T.serif, marginTop: 4, color: T.mint }}>{clean}</div>
        </Card>
        <Card>
          <Eyebrow>Exceptions</Eyebrow>
          <div style={{ fontSize: 28, fontWeight: 700, fontFamily: T.serif, marginTop: 4, color: T.brass }}>{exceptions}</div>
        </Card>
        <Card>
          <Eyebrow>Payment value held for review</Eyebrow>
          <div style={{ fontSize: 22, fontWeight: 700, fontFamily: T.serif, marginTop: 4 }}>{money(heldValue)}</div>
          <div style={{ fontSize: 11, color: T.inkSoft, marginTop: 2 }}>of {money(totalValue)} total inbound value</div>
        </Card>
      </div>

      <Card>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <PackageCheck size={16} color={T.green} />
          <Eyebrow>Goods receipt — PO / GRN / Invoice three-way match</Eyebrow>
        </div>
        <div style={{ fontSize: 11.5, color: T.inkSoft, marginTop: 4 }}>
          Every inbound receipt is checked against its purchase order and vendor invoice. Clean matches clear automatically.
          Variances the agent has a policy for are resolved and logged. Anything novel, a new vendor, an unexplained price
          change, goes to a human before payment moves.
        </div>

        <div style={{ display: 'grid', gap: 12, marginTop: 14 }}>
          {GRN_RECORDS.map(g => (
            <div key={g.id} style={{ border: `1px solid ${T.line}`, borderRadius: 12, padding: '13px 15px' }}>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                <span style={{
                  fontFamily: T.mono, fontSize: 10.5, fontWeight: 700, color: STATUS_COLOR[g.matchStatus],
                  background: STATUS_COLOR[g.matchStatus] + '1A', padding: '3px 9px', borderRadius: 999,
                }}>{STATUS_LABEL[g.matchStatus]}</span>
                <span style={{ fontWeight: 700, fontSize: 13.5, flex: 1 }}>{g.sku}</span>
                <AgentBadge autoResolved={g.autoResolved} classification={g.classification} />
              </div>

              <div style={{ fontSize: 12, color: T.inkSoft, marginTop: 6 }}>
                {g.vendor} · {g.dock} dock · {g.id} · {g.po} · {g.invoice}
              </div>

              <div style={{
                display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginTop: 10,
                background: T.ivory, borderRadius: 9, padding: '9px 11px', fontSize: 12,
              }}>
                <div>
                  <div style={{ fontFamily: T.mono, fontSize: 10, color: T.inkSoft }}>PO QTY / RATE</div>
                  <div style={{ fontWeight: 600 }}>{g.poQty} @ {money(g.poRate)}</div>
                </div>
                <div>
                  <div style={{ fontFamily: T.mono, fontSize: 10, color: T.inkSoft }}>RECEIVED QTY</div>
                  <div style={{ fontWeight: 600, color: g.receivedQty !== g.poQty ? T.amber : T.ink }}>{g.receivedQty}</div>
                </div>
                <div>
                  <div style={{ fontFamily: T.mono, fontSize: 10, color: T.inkSoft }}>INVOICE QTY / RATE</div>
                  <div style={{ fontWeight: 600, color: g.invoiceRate !== g.poRate ? T.claret : T.ink }}>{g.invoiceQty} @ {money(g.invoiceRate)}</div>
                </div>
                <div>
                  <div style={{ fontFamily: T.mono, fontSize: 10, color: T.inkSoft }}>CONDITION</div>
                  <div style={{ fontWeight: 600 }}>{g.condition}</div>
                </div>
              </div>

              <ReasoningLine reasoning={g.reasoning} agentAction={g.agentAction} />
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
