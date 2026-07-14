import { Document, Page, Text, View, StyleSheet, Image } from '@react-pdf/renderer';
import { Company, Document as DocType, Product } from '@/api-client-react';

// ─── Shared helpers ────────────────────────────────────────────────────────────

function companyAddress(c: Company) {
  return [c.addressLine1, c.addressLine2, c.city, c.postcode]
    .filter(Boolean)
    .join(', ');
}

function fmt(n: number | string | undefined | null, decimals = 2) {
  const v = Number(n ?? 0);
  return isNaN(v) ? '0.00' : v.toFixed(decimals);
}

function fmtDate(d: string | undefined | null) {
  if (!d) return '';
  try {
    return new Date(d).toLocaleDateString('en-GB');
  } catch {
    return d;
  }
}

// ─── Waste / Weighbridge shared layout ─────────────────────────────────────────

const wasteStyles = StyleSheet.create({
  page: { fontFamily: 'Helvetica', fontSize: 9, padding: 28, color: '#111' },
  // Header
  hdrRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  hdrLeft: { flex: 1 },
  hdrCenter: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  hdrRight: { flex: 1, alignItems: 'center' },
  coName: { fontSize: 12, fontFamily: 'Helvetica-Bold', color: '#000080' },
  coAddr: { fontSize: 8, color: '#000080' },
  docTitle: { fontSize: 16, fontFamily: 'Helvetica-Bold', color: '#111', textAlign: 'center' },
  docSubtitle: { fontSize: 13, fontFamily: 'Helvetica-Bold', color: '#111', marginBottom: 1, textAlign: 'center' },
  reprintLabel: { fontSize: 15, fontFamily: 'Helvetica-Bold', color: '#111', marginTop: 8, textAlign: 'center', letterSpacing: 1 },
  divider: { borderBottomWidth: 1, borderBottomColor: '#000080', marginVertical: 5 },
  
  // Top info grid
  grid: { flexDirection: 'row', marginBottom: 6 },
  gridLeft: { width: '40%', marginRight: 6 },
  gridRight: { flex: 1 },
  
  gridHeaderSingle: { backgroundColor: '#000080', color: '#fff', padding: 3, fontSize: 8, fontFamily: 'Helvetica-Bold', textAlign: 'center' },
  gridValueBox: { borderWidth: 1, borderColor: '#000080', padding: 4, minHeight: 48, borderTopWidth: 0 },
  
  gridHeaderRow: { flexDirection: 'row', backgroundColor: '#000080' },
  gridHeaderCell: { flex: 1, padding: 3, borderRightWidth: 1, borderRightColor: '#fff', fontSize: 8, fontFamily: 'Helvetica-Bold', color: '#fff', textAlign: 'center' },
  gridHeaderCellLast: { flex: 1, padding: 3, fontSize: 8, fontFamily: 'Helvetica-Bold', color: '#fff', textAlign: 'center' },
  
  gridValueRow: { flexDirection: 'row', borderWidth: 1, borderColor: '#000080', borderTopWidth: 0, minHeight: 22, marginBottom: 4 },
  gridValueCell: { flex: 1, padding: 3, borderRightWidth: 1, borderRightColor: '#000080', fontSize: 8, textAlign: 'center' },
  gridValueCellLast: { flex: 1, padding: 3, fontSize: 8, textAlign: 'center' },
  
  // Legacy grid classes (kept temporarily for other uses if any)
  gridRow: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#bbb' },
  gridCell: { flex: 1, padding: 3, borderRightWidth: 1, borderRightColor: '#bbb', fontSize: 8 },
  gridCellLast: { flex: 1, padding: 3, fontSize: 8 },
  gridLabel: { fontSize: 7, color: '#888' },
  gridValue: { fontFamily: 'Helvetica-Bold', fontSize: 9 },
  
  haulierRow: { flexDirection: 'row', padding: 3 },
  
  // Line items table
  table: { borderWidth: 1, borderColor: '#000080', marginBottom: 6 },
  tableHdr: { flexDirection: 'row', backgroundColor: '#000080', color: '#fff', paddingVertical: 5, paddingHorizontal: 4, alignItems: 'center' },
  tableHdrCell: { fontSize: 8, fontFamily: 'Helvetica-Bold', color: '#fff' },
  tableRow: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: '#000080', paddingVertical: 5, paddingHorizontal: 4, alignItems: 'center', minHeight: 20 },
  tableCell: { fontSize: 8 },
  colSrNo: { width: '6%', textAlign: 'center' },
  colRef: { width: '10%' },
  colDesc: { flex: 1 },
  colPrice: { width: '10%', textAlign: 'right' },
  colTaxRate: { width: '10%', textAlign: 'center' },
  colUnits: { width: '10%', textAlign: 'center' },
  colWeight: { width: '12%', textAlign: 'right' },
  colAmount: { width: '12%', textAlign: 'right' },
  // Weight total
  totalWeightRow: { flexDirection: 'row', justifyContent: 'flex-end', marginBottom: 8 },
  totalWeightLabel: { fontFamily: 'Helvetica-Bold', fontSize: 9, marginRight: 8 },
  totalWeightValue: { fontSize: 9, width: 60, textAlign: 'right', borderBottomWidth: 1, borderColor: '#000080' },
  // Container / signature block
  sigBlock: { flexDirection: 'row', marginTop: 6, borderWidth: 1, borderColor: '#000080' },
  sigLeft: { flex: 1, borderRightWidth: 1, borderColor: '#000080', padding: 12 },
  sigRight: { flex: 1, padding: 12 },
  sigLine: { borderBottomWidth: 1, borderColor: '#555', marginBottom: 6, marginTop: 14, width: '80%' },
  sigLabel: { fontSize: 8, color: '#555', marginBottom: 4 },
  sigValue: { fontSize: 8, fontFamily: 'Helvetica-Bold', color: '#111' },
  // Certification
  certText: { fontSize: 8, color: '#555', marginTop: 10, lineHeight: 1.4, textAlign: 'center' },
  tallyText: { fontSize: 8, fontFamily: 'Helvetica-Bold', textAlign: 'center', marginTop: 6 },
  // Financial footer
  finRow: { flexDirection: 'row', borderWidth: 1, borderColor: '#000080', marginTop: 8 },
  finHdrRow: { flexDirection: 'row', backgroundColor: '#000080' },
  finHdrCell: { flex: 1, padding: 3, borderRightWidth: 1, borderRightColor: '#fff', fontSize: 8, fontFamily: 'Helvetica-Bold', color: '#fff', textAlign: 'center' },
  finHdrCellLast: { flex: 1, padding: 3, fontSize: 8, fontFamily: 'Helvetica-Bold', color: '#fff', textAlign: 'center' },
  finValRow: { flexDirection: 'row', borderWidth: 1, borderColor: '#000080', borderTopWidth: 0 },
  finValCell: { flex: 1, padding: 4, borderRightWidth: 1, borderRightColor: '#000080', alignItems: 'center' },
  finValCellLast: { flex: 1, padding: 4, alignItems: 'center' },
  finCell: { flex: 1, padding: 4, borderRightWidth: 1, borderRightColor: '#999', alignItems: 'center' },
  finCellLast: { flex: 1, padding: 4, alignItems: 'center' },
  finLabel: { fontSize: 7, color: '#777' },
  finValue: { fontSize: 10, fontFamily: 'Helvetica-Bold' },
  // Licence footer
  licRow: { flexDirection: 'row', marginTop: 12, paddingTop: 4 },
  licCell: { flex: 1, fontSize: 7, color: '#333', textAlign: 'center' },
  licLabel: { fontSize: 7, fontFamily: 'Helvetica-Bold', color: '#000080', marginBottom: 2 },
  licValue: { fontSize: 7 },
  // Advice note heading row
  adviceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 6, marginTop: 2 },
  adviceHeading: { fontSize: 16, fontFamily: 'Helvetica-Bold', color: '#111' },
});

function WasteDoc({ document: doc, company, products = [] }: { document: DocType; company: Company; products?: Product[] }) {
  const d = (doc.data ?? {}) as Record<string, any>;
  const isWTN = doc.type === 'waste_transfer_note';
  const isWeighbridge = doc.type === 'weighbridge_ticket';
  const items = (d.lineItems as any[]) || [];
  const productsById = new Map(products.map((p) => [p.id, p]));
  const ewcCodeFor = (item: any) =>
    item.ewcCode ?? (item.productId ? productsById.get(item.productId)?.ewcCode : undefined) ?? '';

  const totalLineWeight = items.reduce(
    (s: number, i: any) => s + (Number(i.netWeight ?? i.quantity) || 0),
    0
  );
  const totalWeight = Number(d.totalWeight) || (isWeighbridge ? Number(d.netWeight) : totalLineWeight) || 0;
  // Use pre-calculated values from the form; fall back to computing from items
  const goodsTotal = Number(d.goodsTotal) ||
    items.reduce((s: number, i: any) => s + (Number(i.netWeight || i.quantity) || 0) * (Number(i.unitPrice) || 0), 0);
  const vatRate = Number(d._vatRate) || 0;
  const includeVat = d.includeVat === 'Yes';
  const vatAmount = Number(d.vatAmount) || (includeVat ? goodsTotal * (vatRate / 100 || 0.2) : 0);
  const grandTotal = Number(d.grandTotal) || (goodsTotal + vatAmount);

  const addr = companyAddress(company);

  return (
    <Page size="A4" style={wasteStyles.page}>
      {/* ── Company header ── */}
      <View style={wasteStyles.hdrRow}>
        <View style={wasteStyles.hdrLeft}>
          <Text style={wasteStyles.coName}>{company.name}</Text>
          {addr ? <Text style={wasteStyles.coAddr}>{addr}</Text> : null}
          {company.phone ? <Text style={wasteStyles.coAddr}>Tel: {company.phone}</Text> : null}
          {company.email ? <Text style={wasteStyles.coAddr}>Email: {company.email}</Text> : null}
          {company.eaPermitNo ? <Text style={wasteStyles.coAddr}>EA Permit No: {company.eaPermitNo}</Text> : null}
          {company.wasteLicense ? <Text style={wasteStyles.coAddr}>Waste Carrier License: {company.wasteLicense}</Text> : null}
          {company.siteLicenceNo ? <Text style={wasteStyles.coAddr}>Site License: {company.siteLicenceNo}</Text> : null}
        </View>
        <View style={wasteStyles.hdrCenter}>
          {company.logoUrl ? (
            <Image src={company.logoUrl} style={{ width: 100, height: 60, objectFit: 'contain' }} />
          ) : null}
        </View>
        <View style={wasteStyles.hdrRight}>
          {isWTN ? (
            <>
              <Text style={wasteStyles.docSubtitle}>Duty of Care</Text>
              <Text style={wasteStyles.docTitle}>Waste Transfer Note</Text>
            </>
          ) : (
            <Text style={wasteStyles.docTitle}>Weighbridge Ticket</Text>
          )}
        </View>
      </View>

      {/* ── Advice Note heading row ── */}
      {isWTN && (
        <View style={wasteStyles.adviceRow}>
          <Text style={wasteStyles.adviceHeading}>
            {'Advice Note'}
            {d.transferDirection ? ` \u2013 ${d.transferDirection}` : ''}
          </Text>
        </View>
      )}

      {/* ── Top info grid ── */}
      <View style={wasteStyles.grid}>
        <View style={wasteStyles.gridLeft}>
          <Text style={wasteStyles.gridHeaderSingle}>Name &amp; Address</Text>
          <View style={wasteStyles.gridValueBox}>
            {d.customerName ? <Text style={wasteStyles.gridValue}>{d.customerName}</Text> : null}
            {d.customerAddress ? <Text style={[wasteStyles.coAddr, { marginTop: 4, color: '#000' }]}>{d.customerAddress}</Text> : null}
          </View>
        </View>
        <View style={wasteStyles.gridRight}>
          <View style={wasteStyles.gridHeaderRow}>
            <Text style={wasteStyles.gridHeaderCell}>Date</Text>
            <Text style={wasteStyles.gridHeaderCell}>Time</Text>
            <Text style={wasteStyles.gridHeaderCellLast}>Vehicle No.</Text>
          </View>
          <View style={wasteStyles.gridValueRow}>
            <Text style={wasteStyles.gridValueCell}>{fmtDate(d.date)}</Text>
            <Text style={wasteStyles.gridValueCell}>{d.time ?? ''}</Text>
            <Text style={wasteStyles.gridValueCellLast}>{d.vehicleNo ?? ''}</Text>
          </View>
          
          <View style={wasteStyles.gridHeaderRow}>
            <Text style={wasteStyles.gridHeaderCell}>Number</Text>
            <Text style={wasteStyles.gridHeaderCell}>Acc. No</Text>
            <Text style={wasteStyles.gridHeaderCellLast}>SIC Code</Text>
          </View>
          <View style={[wasteStyles.gridValueRow, { marginBottom: 0 }]}>
            <Text style={wasteStyles.gridValueCell}>{doc.reference ?? ''}</Text>
            <Text style={wasteStyles.gridValueCell}>{d.accountNo ?? d.customerRef ?? ''}</Text>
            <Text style={wasteStyles.gridValueCellLast}>{d.sicCode ?? ''}</Text>
          </View>
          {isWeighbridge && (
            <View style={wasteStyles.haulierRow}>
              <Text style={wasteStyles.gridLabel}>Haulier: </Text>
              <Text style={wasteStyles.gridValue}>{d.haulier ?? ''}</Text>
            </View>
          )}
        </View>
      </View>

      {/* ── Line items table (WTN) ── */}
      {isWTN && (
        <View style={wasteStyles.table}>
          <View style={wasteStyles.tableHdr}>
            <Text style={[wasteStyles.tableHdrCell, wasteStyles.colSrNo]}>Sr No</Text>
            <Text style={[wasteStyles.tableHdrCell, wasteStyles.colRef]}>EWC Code</Text>
            <Text style={[wasteStyles.tableHdrCell, { flex: 1 }]}>Description</Text>
            <Text style={[wasteStyles.tableHdrCell, wasteStyles.colWeight]}>Gross Wt</Text>
            <Text style={[wasteStyles.tableHdrCell, wasteStyles.colWeight]}>Deduction</Text>
            <Text style={[wasteStyles.tableHdrCell, wasteStyles.colWeight]}>Net Wt</Text>
            <Text style={[wasteStyles.tableHdrCell, wasteStyles.colPrice]}>£ Price/t</Text>
            <Text style={[wasteStyles.tableHdrCell, wasteStyles.colAmount]}>Amount</Text>
          </View>
          {items.map((item: any, i: number) => {
            const net = Number(item.netWeight) || 0;
            return (
              <View style={wasteStyles.tableRow} key={i}>
                <Text style={[wasteStyles.tableCell, wasteStyles.colSrNo]}>{i + 1}</Text>
                <Text style={[wasteStyles.tableCell, wasteStyles.colRef]}>{ewcCodeFor(item)}</Text>
                <Text style={[wasteStyles.tableCell, { flex: 1 }]}>{item.description ?? ''}</Text>
                <Text style={[wasteStyles.tableCell, wasteStyles.colWeight]}>{item.grossWeight != null ? String(item.grossWeight) : ''}</Text>
                <Text style={[wasteStyles.tableCell, wasteStyles.colWeight]}>{item.deduction != null ? String(item.deduction) : ''}</Text>
                <Text style={[wasteStyles.tableCell, wasteStyles.colWeight]}>{net > 0 ? net.toFixed(3) : ''}</Text>
                <Text style={[wasteStyles.tableCell, wasteStyles.colPrice]}>{item.unitPrice ? fmt(item.unitPrice) : ''}</Text>
                <Text style={[wasteStyles.tableCell, wasteStyles.colAmount]}></Text>
              </View>
            );
          })}
          {items.length === 0 && (
            <View style={wasteStyles.tableRow}>
              <Text style={[wasteStyles.tableCell, { flex: 1 }]}> </Text>
            </View>
          )}
          {/* Totals row */}
          <View style={[wasteStyles.tableRow, { borderTopWidth: 2, borderTopColor: '#000080', backgroundColor: '#f0f4ff' }]}>
            <Text style={[wasteStyles.tableCell, wasteStyles.colSrNo]} />
            <Text style={[wasteStyles.tableCell, wasteStyles.colRef]} />
            <Text style={[wasteStyles.tableCell, { flex: 1, fontFamily: 'Helvetica-Bold' }]}>Totals ({d.weightUnit ?? 'Ton'})</Text>
            <Text style={[wasteStyles.tableCell, wasteStyles.colWeight, { fontFamily: 'Helvetica-Bold' }]}>
              {items.reduce((s: number, i: any) => s + (Number(i.grossWeight) || 0), 0).toFixed(3)}
            </Text>
            <Text style={[wasteStyles.tableCell, wasteStyles.colWeight, { fontFamily: 'Helvetica-Bold' }]}>
              {items.reduce((s: number, i: any) => s + (Number(i.deduction) || 0), 0).toFixed(3)}
            </Text>
            <Text style={[wasteStyles.tableCell, wasteStyles.colWeight, { fontFamily: 'Helvetica-Bold' }]}>
              {items.reduce((s: number, i: any) => s + (Number(i.netWeight) || 0), 0).toFixed(3)}
            </Text>
            <Text style={[wasteStyles.tableCell, wasteStyles.colPrice]} />
            <Text style={[wasteStyles.tableCell, wasteStyles.colAmount, { fontFamily: 'Helvetica-Bold' }]}>
              {fmt(items.reduce((s: number, i: any) => s + ((Number(i.netWeight) || 0) * (Number(i.unitPrice) || 0)), 0))}
            </Text>
          </View>
        </View>
      )}

      {/* Weighbridge: material table */}
      {isWeighbridge && (
        <View style={wasteStyles.table}>
          <View style={wasteStyles.tableHdr}>
            <Text style={[wasteStyles.tableHdrCell, wasteStyles.colRef]}>EWC Code</Text>
            <Text style={[wasteStyles.tableHdrCell, wasteStyles.colDesc]}>Description</Text>
            <Text style={[wasteStyles.tableHdrCell, wasteStyles.colUnits]}>Units</Text>
            <Text style={[wasteStyles.tableHdrCell, wasteStyles.colWeight]}>Weight</Text>
          </View>
          {items.map((item: any, i: number) => (
            <View style={wasteStyles.tableRow} key={i}>
              <Text style={[wasteStyles.tableCell, wasteStyles.colRef]}>{i === 0 ? (d.ewcCode ?? '') : ''}</Text>
              <Text style={[wasteStyles.tableCell, wasteStyles.colDesc]}>{item.description ?? ''}</Text>
              <Text style={[wasteStyles.tableCell, wasteStyles.colUnits]}>{d.weightUnit ?? 'Tonnes'}</Text>
              <Text style={[wasteStyles.tableCell, wasteStyles.colWeight]}>{item.quantity ?? ''}</Text>
            </View>
          ))}
          {items.length === 0 && (
            <View style={wasteStyles.tableRow}>
              <Text style={[wasteStyles.tableCell, wasteStyles.colDesc]}> </Text>
            </View>
          )}
          <View style={[wasteStyles.tableRow, { borderTopWidth: 2, borderTopColor: '#000080' }]}>
            <Text style={[wasteStyles.tableCell, wasteStyles.colRef]}></Text>
            <View style={wasteStyles.colDesc}>
              <Text style={wasteStyles.tableCell}>Gross</Text>
              <Text style={wasteStyles.tableCell}>Tare</Text>
              <Text style={[wasteStyles.tableCell, { fontFamily: 'Helvetica-Bold' }]}>Net</Text>
            </View>
            <View style={wasteStyles.colUnits}>
              <Text style={wasteStyles.tableCell}> </Text>
              <Text style={wasteStyles.tableCell}> </Text>
              <Text style={wasteStyles.tableCell}> </Text>
            </View>
            <View style={wasteStyles.colWeight}>
              <Text style={[wasteStyles.tableCell, { textAlign: 'right' }]}>{d.grossWeight ?? ''}</Text>
              <Text style={[wasteStyles.tableCell, { textAlign: 'right' }]}>{d.tareWeight ?? ''}</Text>
              <Text style={[wasteStyles.tableCell, { textAlign: 'right', fontFamily: 'Helvetica-Bold' }]}>{d.netWeight ?? ''}</Text>
            </View>
          </View>
        </View>
      )}

      <View style={{ flexGrow: 1 }} />

      {/* ── Total Weight ── */}
      <View style={wasteStyles.totalWeightRow}>
        <Text style={wasteStyles.totalWeightLabel}>Total Weight:</Text>
        <Text style={wasteStyles.totalWeightValue}>{totalWeight || ''}</Text>
      </View>

      {/* ── Container / Holder / Signatures ── */}
      <View style={wasteStyles.sigBlock}>
        <View style={wasteStyles.sigLeft}>
          <Text style={wasteStyles.sigLabel}>Container: <Text style={wasteStyles.sigValue}>{d.containerType ?? 'Loose'}</Text></Text>
          <View style={wasteStyles.sigLine} />
          <Text style={wasteStyles.sigLabel}>Signed: ______________________</Text>
          <Text style={wasteStyles.sigLabel}>Full Name: <Text style={wasteStyles.sigValue}>{d.carrierSignedName ?? ''}</Text></Text>
          <Text style={wasteStyles.sigLabel}>Representing: <Text style={wasteStyles.sigValue}>{d.carrierRepresenting ?? ''}</Text></Text>
        </View>
        <View style={wasteStyles.sigRight}>
          <Text style={wasteStyles.sigLabel}>Holder: <Text style={wasteStyles.sigValue}>{d.holderType ?? 'Delivered'}</Text></Text>
          <Text style={wasteStyles.sigLabel}>Licence No: <Text style={wasteStyles.sigValue}>{d.licenceNo ?? ''}</Text></Text>
          <View style={wasteStyles.sigLine} />
          <Text style={wasteStyles.sigLabel}>{isWeighbridge ? 'Driver Signature: ______________________' : 'Signed: ______________________'}</Text>
          <Text style={wasteStyles.sigLabel}>{isWeighbridge ? 'Driver Name: ' : 'Full Name: '}<Text style={wasteStyles.sigValue}>{d.holderSignedName ?? ''}</Text></Text>
          <Text style={wasteStyles.sigLabel}>Representing: <Text style={wasteStyles.sigValue}>{d.holderRepresenting ?? ''}</Text></Text>
        </View>
      </View>

      {/* ── Certification text ── */}
      <Text style={wasteStyles.certText}>
        {isWTN
          ? 'I certify that the material detailed above is my property or that I have full authority to sell it to you and that this load does not contain the following: Liquid Refrigerants (CFC\'s & HCFC\'s), PCBs, Asbestos, Radioactive Material or Pressurised Cylinders. I declare that to the best of my knowledge, the material described above is controlled waste produced in the UK and has not been imported. I declare that I have considered and applied the waste hierarchy to the waste I have produced.'
          : 'I can confirm that I have fulfilled my duty to apply the waste hierarchy as required by regulation 12 of the Waste (England & Wales) Regulations 2011.'}
      </Text>

      <Text style={wasteStyles.tallyText}>
        A TALLY ROLL RECORD OF THE WEIGHTS ON THIS TICKET IS RETAINED FOR A MINIMUM OF 2 YEARS.{'\n'}
        THE TAX SHOWN IS YOUR OUTPUT TAX DUE TO CUSTOMS &amp; EXCISE
      </Text>

      {/* ── Financial totals (WTN only) ── */}
      {isWTN && (
        <View style={{ marginTop: 8 }}>
          <View style={wasteStyles.finHdrRow}>
            <Text style={[wasteStyles.finHdrCell, { flex: 2 }]}>All amounts in sterling (GBP)</Text>
            <Text style={wasteStyles.finHdrCell}>Goods Total</Text>
            <Text style={wasteStyles.finHdrCell}>{includeVat && vatRate > 0 ? `VAT (${vatRate}%)` : 'VAT'}</Text>
            <Text style={wasteStyles.finHdrCellLast}>Total</Text>
          </View>
          <View style={wasteStyles.finValRow}>
            <View style={[wasteStyles.finValCell, { flex: 2 }]}>
              <Text style={wasteStyles.finLabel}>
                {includeVat ? `VAT ${vatRate > 0 ? vatRate : 20}% applied` : 'VAT not applicable'}
              </Text>
            </View>
            <View style={wasteStyles.finValCell}><Text style={wasteStyles.finValue}>£{fmt(goodsTotal)}</Text></View>
            <View style={wasteStyles.finValCell}><Text style={wasteStyles.finValue}>£{fmt(vatAmount)}</Text></View>
            <View style={wasteStyles.finValCellLast}>
              <Text style={[wasteStyles.finValue, { color: '#000080' }]}>£{fmt(grandTotal)}</Text>
            </View>
          </View>
        </View>
      )}

      {/* ── Licence footer ── */}
      <View style={wasteStyles.licRow}>
        <View style={wasteStyles.licCell}>
          <Text style={wasteStyles.licLabel}>Waste Carrier Lic. No.</Text>
          <Text style={wasteStyles.licValue}>{company.wasteLicense ?? ''}</Text>
        </View>
        <View style={wasteStyles.licCell}>
          <Text style={wasteStyles.licLabel}>Site Licence No.</Text>
          <Text style={wasteStyles.licValue}>{company.siteLicenceNo ?? ''}</Text>
        </View>
        <View style={wasteStyles.licCell}>
          <Text style={wasteStyles.licLabel}>SIC Code</Text>
          <Text style={wasteStyles.licValue}>{d.sicCode ?? ''}</Text>
        </View>
        <View style={wasteStyles.licCell}>
          <Text style={wasteStyles.licLabel}>Company Reg No</Text>
          <Text style={wasteStyles.licValue}>{company.registrationNumber ?? ''}</Text>
        </View>
        <View style={wasteStyles.licCell}>
          <Text style={wasteStyles.licLabel}>EORI No.</Text>
          <Text style={wasteStyles.licValue}>{company.eoriNo ?? ''}</Text>
        </View>
      </View>
    </Page>
  );
}

// ─── Delivery Note ─────────────────────────────────────────────────────────────

const dnStyles = StyleSheet.create({
  page: { fontFamily: 'Helvetica', fontSize: 9, padding: 36, color: '#111' },
  centeredName: { fontSize: 15, fontFamily: 'Helvetica-Bold', textAlign: 'center', marginBottom: 4 },
  regRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10, fontSize: 8, color: '#444' },
  regCol: { flex: 1 },
  titleBlock: { alignItems: 'center', marginBottom: 14 },
  docTitle: { fontSize: 16, fontFamily: 'Helvetica-Bold', textDecoration: 'underline', textTransform: 'uppercase' },
  fromToRow: { flexDirection: 'row', borderWidth: 1, borderColor: '#888', marginBottom: 12 },
  fromToCol: { flex: 1, padding: 8 },
  fromToDivider: { borderRightWidth: 1, borderRightColor: '#888' },
  fromToHeader: { fontSize: 8, fontFamily: 'Helvetica-Bold', marginBottom: 4, textTransform: 'uppercase', color: '#555' },
  fromToName: { fontSize: 10, fontFamily: 'Helvetica-Bold', marginBottom: 2 },
  fromToText: { fontSize: 8, color: '#333', lineHeight: 1.4 },
  logisticsTitle: { fontSize: 9, fontFamily: 'Helvetica-Bold', textTransform: 'uppercase', backgroundColor: '#eee', padding: 4, marginBottom: 4 },
  logisticsRow: { flexDirection: 'row', marginBottom: 3 },
  logisticsLabel: { width: 130, fontSize: 8, color: '#555' },
  logisticsValue: { flex: 1, fontSize: 8, fontFamily: 'Helvetica-Bold' },
  table: { borderWidth: 1, borderColor: '#888', marginTop: 10, marginBottom: 10 },
  tableHdr: { flexDirection: 'row', backgroundColor: '#333', padding: 4 },
  tableHdrText: { fontSize: 8, fontFamily: 'Helvetica-Bold', color: '#fff' },
  tableRow: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: '#ddd', padding: 4 },
  tableCell: { fontSize: 8 },
  colRef: { width: '10%' },
  colDesc: { flex: 1 },
  colWeight: { width: '20%', textAlign: 'right' },
  receiptRow: { flexDirection: 'row', marginBottom: 6 },
  receiptLabel: { width: 100, fontSize: 8, color: '#555' },
  receiptValue: { flex: 1, fontSize: 8, borderBottomWidth: 1, borderColor: '#aaa' },
  sigLine: { borderBottomWidth: 1, borderColor: '#555', marginTop: 12, marginBottom: 3, width: '60%' },
  footer: { fontSize: 7, textAlign: 'center', color: '#666', marginTop: 14, lineHeight: 1.5 },
  divider: { borderBottomWidth: 1, borderBottomColor: '#999', marginVertical: 8 },
});

function DeliveryNotePDF({ document: doc, company }: { document: DocType; company: Company }) {
  const d = (doc.data ?? {}) as Record<string, any>;
  const items = (d.lineItems as any[]) || [];
  const addr = companyAddress(company);

  return (
    <Page size="A4" style={wasteStyles.page}>
      {/* ── Company header ── */}
      <View style={wasteStyles.hdrRow}>
        <View style={wasteStyles.hdrLeft}>
          {company.logoUrl ? (
            <Image src={company.logoUrl} style={{ width: 100, height: 45, objectFit: 'contain', marginBottom: 2 }} />
          ) : (
            <Text style={wasteStyles.coName}>{company.name}</Text>
          )}
          {company.logoUrl && <Text style={wasteStyles.coName}>{company.name}</Text>}
          {addr ? <Text style={wasteStyles.coAddr}>{addr}</Text> : null}
          {company.phone ? <Text style={wasteStyles.coAddr}>Tel: {company.phone}</Text> : null}
          {company.email ? <Text style={wasteStyles.coAddr}>Email: {company.email}</Text> : null}
          {company.wasteLicense ? <Text style={wasteStyles.coAddr}>Waste Carrier Licence: {company.wasteLicense}</Text> : null}
          {company.siteLicenceNo ? <Text style={wasteStyles.coAddr}>Site Licence: {company.siteLicenceNo}</Text> : null}
        </View>
        <View style={wasteStyles.hdrRight}>
          <Text style={wasteStyles.docTitle}>Delivery Note</Text>
          <Text style={wasteStyles.docSubtitle}>Advice Note</Text>
          <Text style={[wasteStyles.coAddr, { marginTop: 4 }]}>Ref: {doc.reference}</Text>
          <Text style={wasteStyles.coAddr}>Date: {fmtDate(doc.createdAt)}</Text>
        </View>
      </View>

      <View style={wasteStyles.divider} />

      {/* ── Top info grid ── */}
      <View style={wasteStyles.grid}>
        <View style={wasteStyles.gridLeft}>
          <Text style={wasteStyles.gridHeaderSingle}>Deliver To</Text>
          <View style={wasteStyles.gridValueBox}>
            {d.recipientName ? <Text style={wasteStyles.gridValue}>{d.recipientName}</Text> : null}
            {d.recipientAddress ? <Text style={[wasteStyles.coAddr, { marginTop: 4, color: '#000' }]}>{d.recipientAddress}</Text> : null}
            {d.recipientPhone ? <Text style={[wasteStyles.coAddr, { marginTop: 4, color: '#000' }]}>Tel: {d.recipientPhone}</Text> : null}
            {d.recipientEmail ? <Text style={[wasteStyles.coAddr, { marginTop: 4, color: '#000' }]}>Email: {d.recipientEmail}</Text> : null}
          </View>
        </View>
        <View style={wasteStyles.gridRight}>
          <View style={wasteStyles.gridHeaderRow}>
            <Text style={wasteStyles.gridHeaderCell}>Date</Text>
            <Text style={wasteStyles.gridHeaderCell}>Transport Company</Text>
            <Text style={wasteStyles.gridHeaderCellLast}>Vehicle No.</Text>
          </View>
          <View style={wasteStyles.gridValueRow}>
            <Text style={wasteStyles.gridValueCell}>{fmtDate(d.deliveryDate)}</Text>
            <Text style={wasteStyles.gridValueCell}>{d.transportCompany ?? ''}</Text>
            <Text style={wasteStyles.gridValueCellLast}>{d.vehicleNumber ?? ''}</Text>
          </View>
          
          <View style={wasteStyles.gridHeaderRow}>
            <Text style={wasteStyles.gridHeaderCellLast}>Carrier Waste Licence</Text>
          </View>
          <View style={[wasteStyles.gridValueRow, { marginBottom: 0 }]}>
            <Text style={wasteStyles.gridValueCellLast}>{d.carrierLicence ?? company.wasteLicense ?? ''}</Text>
          </View>
        </View>
      </View>

      {/* ── Line items table ── */}
      <View style={wasteStyles.table}>
        <View style={wasteStyles.tableHdr}>
          <Text style={[wasteStyles.tableHdrCell, wasteStyles.colRef]}>Ref</Text>
          <Text style={[wasteStyles.tableHdrCell, wasteStyles.colDesc]}>Description</Text>
          <Text style={[wasteStyles.tableHdrCell, wasteStyles.colWeight]}>Weight (Tons)</Text>
        </View>
        {items.map((item: any, i: number) => {
          return (
            <View style={wasteStyles.tableRow} key={i}>
              <Text style={[wasteStyles.tableCell, wasteStyles.colRef]}>{i + 1}</Text>
              <Text style={[wasteStyles.tableCell, wasteStyles.colDesc]}>{item.description ?? ''}</Text>
              <Text style={[wasteStyles.tableCell, wasteStyles.colWeight]}>{item.quantity ? fmt(item.quantity) : ''}</Text>
            </View>
          );
        })}
        {items.length === 0 && (
          <View style={wasteStyles.tableRow}>
            <Text style={[wasteStyles.tableCell, wasteStyles.colDesc]}> </Text>
          </View>
        )}
      </View>

      <View style={{ flexGrow: 1 }} />

      {/* ── Total Weight ── */}
      <View style={wasteStyles.totalWeightRow}>
        <Text style={wasteStyles.totalWeightLabel}>Total Weight:</Text>
        <Text style={wasteStyles.totalWeightValue}>
          {fmt(items.reduce((s: number, i: any) => s + (Number(i.quantity) || 0), 0))}
        </Text>
      </View>

      {/* ── Container / Holder / Signatures ── */}
      <View style={wasteStyles.sigBlock}>
        <View style={wasteStyles.sigLeft}>
          <Text style={wasteStyles.sigLabel}>Representing (Sender): <Text style={wasteStyles.sigValue}>{company.name}</Text></Text>
        </View>
        <View style={wasteStyles.sigRight}>
          <Text style={wasteStyles.sigLabel}>Representing (Recipient): <Text style={wasteStyles.sigValue}>{d.recipientName ?? ''}</Text></Text>
          <Text style={wasteStyles.sigLabel}>Received By: <Text style={wasteStyles.sigValue}>{d.receivedBy ?? ''}</Text></Text>
          <View style={wasteStyles.sigLine} />
          <Text style={wasteStyles.sigLabel}>Signed: ______________________</Text>
          <Text style={wasteStyles.sigLabel}>Date / Time: <Text style={wasteStyles.sigValue}>{fmtDate(d.receivedDate)} {d.receivedTime ?? ''}</Text></Text>
        </View>
      </View>

      <Text style={[wasteStyles.certText, { textAlign: 'center' }]}>
        Any shortage or damage must be notified within 24 hours of receipt of goods.{'\n'}
        Complaints can only be accepted if made in writing within 3 days of receipt of goods.{'\n'}
        No goods may be returned without prior authorisation from company.{'\n'}
        {[company.email, company.website].filter(Boolean).join(' | ')}
      </Text>

      {/* ── Licence footer ── */}
      <View style={wasteStyles.licRow}>
        <View style={wasteStyles.licCell}>
          <Text style={wasteStyles.licLabel}>Company Reg No.</Text>
          <Text style={wasteStyles.licValue}>{company.registrationNumber ?? ''}</Text>
        </View>
        <View style={wasteStyles.licCell}>
          <Text style={wasteStyles.licLabel}>VAT No.</Text>
          <Text style={wasteStyles.licValue}>{company.vatNumber ?? ''}</Text>
        </View>
      </View>
    </Page>
  );
}

// ─── Invoice ───────────────────────────────────────────────────────────────────

const invStyles = StyleSheet.create({
  page: { fontFamily: 'Helvetica', fontSize: 9, padding: 40, color: '#111' },
  hdrRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 24 },
  hdrLeft: {},
  coName: { fontSize: 14, fontFamily: 'Helvetica-Bold', marginBottom: 2 },
  coAddr: { fontSize: 8, color: '#555', lineHeight: 1.4 },
  docTitle: { fontSize: 26, fontFamily: 'Helvetica-Bold', textTransform: 'uppercase', color: '#1D3461', textAlign: 'right' },
  docMeta: { fontSize: 8, color: '#666', textAlign: 'right', marginTop: 4, lineHeight: 1.6 },
  divider: { borderBottomWidth: 2, borderBottomColor: '#1D3461', marginBottom: 16 },
  billRow: { flexDirection: 'row', marginBottom: 20 },
  billCol: { flex: 1 },
  billLabel: { fontSize: 8, fontFamily: 'Helvetica-Bold', color: '#1D3461', textTransform: 'uppercase', marginBottom: 4 },
  billName: { fontSize: 10, fontFamily: 'Helvetica-Bold', marginBottom: 2 },
  billText: { fontSize: 8, color: '#444', lineHeight: 1.4 },
  table: { borderWidth: 1, borderColor: '#ddd', marginBottom: 12 },
  tableHdr: { flexDirection: 'row', backgroundColor: '#1D3461', padding: 6 },
  tableHdrText: { color: '#fff', fontSize: 8, fontFamily: 'Helvetica-Bold' },
  tableRow: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: '#eee', padding: 6 },
  tableCell: { fontSize: 8 },
  colDesc: { flex: 3 },
  colQty: { width: '12%', textAlign: 'right' },
  colPrice: { width: '15%', textAlign: 'right' },
  colTotal: { width: '15%', textAlign: 'right' },
  totalsBlock: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 8 },
  totalsBox: { width: 200 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3, fontSize: 8 },
  totalLabel: { color: '#555' },
  totalValue: {},
  grandRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5, borderTopWidth: 1, borderTopColor: '#999', fontFamily: 'Helvetica-Bold', fontSize: 10, marginTop: 4 },
  paymentBox: { marginTop: 20, padding: 10, backgroundColor: '#f9f9f9', borderWidth: 1, borderColor: '#eee' },
  paymentLabel: { fontSize: 8, fontFamily: 'Helvetica-Bold', color: '#1D3461', marginBottom: 4, textTransform: 'uppercase' },
  paymentText: { fontSize: 8, color: '#555', lineHeight: 1.5 },
  footer: { position: 'absolute', bottom: 28, left: 40, right: 40, textAlign: 'center', fontSize: 7, color: '#aaa', borderTopWidth: 1, borderTopColor: '#eee', paddingTop: 6 },
});

function InvoicePDF({ document: doc, company }: { document: DocType; company: Company }) {
  const d = (doc.data ?? {}) as Record<string, any>;
  const items = (d.lineItems as any[]) || [];
  const subtotal = items.reduce((s: number, i: any) => s + (Number(i.quantity) || 0) * (Number(i.unitPrice) || 0), 0);
  const taxRate = Number(d.taxRate) || 0;
  const tax = subtotal * taxRate / 100;
  const total = subtotal + tax;

  return (
    <Page size="A4" style={invStyles.page}>
      <View style={invStyles.hdrRow}>
        <View style={invStyles.hdrLeft}>
          {company.logoUrl ? (
            <Image src={company.logoUrl} style={{ width: 120, height: 55, objectFit: 'contain', marginBottom: 6 }} />
          ) : null}
          <Text style={invStyles.coName}>{company.name}</Text>
          {companyAddress(company) ? <Text style={invStyles.coAddr}>{companyAddress(company)}</Text> : null}
          {company.phone ? <Text style={invStyles.coAddr}>{company.phone}</Text> : null}
          {company.email ? <Text style={invStyles.coAddr}>{company.email}</Text> : null}
          {company.vatNumber ? <Text style={invStyles.coAddr}>VAT: {company.vatNumber}</Text> : null}
          {company.registrationNumber ? <Text style={invStyles.coAddr}>Reg: {company.registrationNumber}</Text> : null}
        </View>
        <View>
          <Text style={invStyles.docTitle}>Invoice</Text>
          <Text style={invStyles.docMeta}>Invoice No: {d.invoiceNumber ?? doc.reference}{'\n'}Date: {fmtDate(d.invoiceDate)}{'\n'}Due: {fmtDate(d.dueDate)}{d.poNumber ? `\nPO: ${d.poNumber}` : ''}</Text>
        </View>
      </View>

      <View style={invStyles.divider} />

      <View style={invStyles.billRow}>
        <View style={invStyles.billCol}>
          <Text style={invStyles.billLabel}>Bill To</Text>
          {d.billToName ? <Text style={invStyles.billName}>{d.billToName}</Text> : null}
          {d.billToAddress ? <Text style={invStyles.billText}>{d.billToAddress}</Text> : null}
          {d.billToEmail ? <Text style={invStyles.billText}>{d.billToEmail}</Text> : null}
        </View>
      </View>

      <View style={invStyles.table}>
        <View style={invStyles.tableHdr}>
          <Text style={[invStyles.tableHdrText, invStyles.colDesc]}>Description</Text>
          <Text style={[invStyles.tableHdrText, invStyles.colQty]}>Qty</Text>
          <Text style={[invStyles.tableHdrText, invStyles.colPrice]}>Unit Price</Text>
          <Text style={[invStyles.tableHdrText, invStyles.colTotal]}>Total</Text>
        </View>
        {items.map((item: any, i: number) => (
          <View style={invStyles.tableRow} key={i}>
            <Text style={[invStyles.tableCell, invStyles.colDesc]}>{item.description}</Text>
            <Text style={[invStyles.tableCell, invStyles.colQty]}>{item.quantity}</Text>
            <Text style={[invStyles.tableCell, invStyles.colPrice]}>£{fmt(item.unitPrice)}</Text>
            <Text style={[invStyles.tableCell, invStyles.colTotal]}>£{fmt((Number(item.quantity) || 0) * (Number(item.unitPrice) || 0))}</Text>
          </View>
        ))}
      </View>

      <View style={invStyles.totalsBlock}>
        <View style={invStyles.totalsBox}>
          <View style={invStyles.totalRow}>
            <Text style={invStyles.totalLabel}>Subtotal</Text>
            <Text style={invStyles.totalValue}>£{fmt(subtotal)}</Text>
          </View>
          {taxRate > 0 && (
            <View style={invStyles.totalRow}>
              <Text style={invStyles.totalLabel}>VAT ({taxRate}%)</Text>
              <Text style={invStyles.totalValue}>£{fmt(tax)}</Text>
            </View>
          )}
          <View style={invStyles.grandRow}>
            <Text>Total Due</Text>
            <Text>£{fmt(total)}</Text>
          </View>
        </View>
      </View>

      {d.paymentTerms ? (
        <View style={invStyles.paymentBox}>
          <Text style={invStyles.paymentLabel}>Payment Terms</Text>
          <Text style={invStyles.paymentText}>{d.paymentTerms}</Text>
        </View>
      ) : null}

      {company.footerNote ? (
        <Text style={invStyles.footer}>{company.footerNote}</Text>
      ) : null}
    </Page>
  );
}

// ─── Remittance Advice ─────────────────────────────────────────────────────────

const raStyles = StyleSheet.create({
  page: { fontFamily: 'Helvetica', fontSize: 9, padding: 40, color: '#111' },
  hdrRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  coName: { fontSize: 13, fontFamily: 'Helvetica-Bold', marginBottom: 2 },
  coAddr: { fontSize: 8, color: '#555', lineHeight: 1.4 },
  docTitle: { fontSize: 20, fontFamily: 'Helvetica-Bold', textTransform: 'uppercase', color: '#1D3461', textAlign: 'right' },
  docMeta: { fontSize: 8, color: '#666', textAlign: 'right', marginTop: 4, lineHeight: 1.6 },
  divider: { borderBottomWidth: 2, borderBottomColor: '#1D3461', marginBottom: 14 },
  infoRow: { flexDirection: 'row', marginBottom: 14 },
  infoCol: { flex: 1 },
  infoLabel: { fontSize: 8, fontFamily: 'Helvetica-Bold', color: '#1D3461', textTransform: 'uppercase', marginBottom: 4 },
  infoValue: { fontSize: 9, fontFamily: 'Helvetica-Bold', marginBottom: 2 },
  infoText: { fontSize: 8, color: '#444', lineHeight: 1.4 },
  payRow: { flexDirection: 'row', backgroundColor: '#f0f4f0', padding: 8, marginBottom: 14, borderRadius: 3 },
  payItem: { flex: 1 },
  payLabel: { fontSize: 7, color: '#777', marginBottom: 2 },
  payValue: { fontSize: 9, fontFamily: 'Helvetica-Bold' },
  table: { borderWidth: 1, borderColor: '#ddd', marginBottom: 12 },
  tableHdr: { flexDirection: 'row', backgroundColor: '#1D3461', padding: 6 },
  tableHdrText: { color: '#fff', fontSize: 8, fontFamily: 'Helvetica-Bold' },
  tableRow: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: '#eee', padding: 6 },
  tableCell: { fontSize: 8 },
  colInvRef: { flex: 2 },
  colAmt: { width: '20%', textAlign: 'right' },
  totalRow: { flexDirection: 'row', justifyContent: 'flex-end', padding: 6, borderTopWidth: 1, borderTopColor: '#ccc' },
  totalLabel: { fontSize: 9, fontFamily: 'Helvetica-Bold', color: '#1D3461', marginRight: 16 },
  totalValue: { fontSize: 11, fontFamily: 'Helvetica-Bold' },
  notes: { marginTop: 12, padding: 8, backgroundColor: '#fafafa', borderWidth: 1, borderColor: '#eee' },
  notesLabel: { fontSize: 8, fontFamily: 'Helvetica-Bold', marginBottom: 4 },
  notesText: { fontSize: 8, color: '#555' },
});

function RemittancePDF({ document: doc, company }: { document: DocType; company: Company }) {
  const d = (doc.data ?? {}) as Record<string, any>;
  const items = (d.lineItems as any[]) || [];
  const total = items.reduce((s: number, i: any) => s + (Number(i.quantity) || 0) * (Number(i.unitPrice) || 0), 0);

  return (
    <Page size="A4" style={raStyles.page}>
      <View style={raStyles.hdrRow}>
        <View>
          {company.logoUrl ? (
            <Image src={company.logoUrl} style={{ width: 110, height: 50, objectFit: 'contain', marginBottom: 4 }} />
          ) : null}
          <Text style={raStyles.coName}>{company.name}</Text>
          {companyAddress(company) ? <Text style={raStyles.coAddr}>{companyAddress(company)}</Text> : null}
          {company.email ? <Text style={raStyles.coAddr}>{company.email}</Text> : null}
          {company.vatNumber ? <Text style={raStyles.coAddr}>VAT: {company.vatNumber}</Text> : null}
        </View>
        <View>
          <Text style={raStyles.docTitle}>Remittance{'\n'}Advice</Text>
          <Text style={raStyles.docMeta}>RA No: {d.remittanceNumber ?? doc.reference}{'\n'}Date: {fmtDate(d.remittanceDate)}</Text>
        </View>
      </View>

      <View style={raStyles.divider} />

      <View style={raStyles.infoRow}>
        <View style={raStyles.infoCol}>
          <Text style={raStyles.infoLabel}>Payee / Supplier</Text>
          {d.payeeName ? <Text style={raStyles.infoValue}>{d.payeeName}</Text> : null}
          {d.payeeAddress ? <Text style={raStyles.infoText}>{d.payeeAddress}</Text> : null}
          {d.payeeReference ? <Text style={raStyles.infoText}>Ref: {d.payeeReference}</Text> : null}
        </View>
      </View>

      <View style={raStyles.payRow}>
        <View style={raStyles.payItem}>
          <Text style={raStyles.payLabel}>Payment Method</Text>
          <Text style={raStyles.payValue}>{d.paymentMethod ?? ''}</Text>
        </View>
        <View style={raStyles.payItem}>
          <Text style={raStyles.payLabel}>Payment Date</Text>
          <Text style={raStyles.payValue}>{fmtDate(d.paymentDate)}</Text>
        </View>
        <View style={raStyles.payItem}>
          <Text style={raStyles.payLabel}>Bank / Payment Reference</Text>
          <Text style={raStyles.payValue}>{d.paymentReference ?? ''}</Text>
        </View>
      </View>

      <View style={raStyles.table}>
        <View style={raStyles.tableHdr}>
          <Text style={[raStyles.tableHdrText, raStyles.colInvRef]}>Invoice Reference / Description</Text>
          <Text style={[raStyles.tableHdrText, raStyles.colAmt]}>Amount (£)</Text>
        </View>
        {items.map((item: any, i: number) => (
          <View style={raStyles.tableRow} key={i}>
            <Text style={[raStyles.tableCell, raStyles.colInvRef]}>{item.description}</Text>
            <Text style={[raStyles.tableCell, raStyles.colAmt]}>£{fmt((Number(item.quantity) || 0) * (Number(item.unitPrice) || 0))}</Text>
          </View>
        ))}
        <View style={raStyles.totalRow}>
          <Text style={raStyles.totalLabel}>Total Paid</Text>
          <Text style={raStyles.totalValue}>£{fmt(total)}</Text>
        </View>
      </View>

      {d.notes ? (
        <View style={raStyles.notes}>
          <Text style={raStyles.notesLabel}>Notes</Text>
          <Text style={raStyles.notesText}>{d.notes}</Text>
        </View>
      ) : null}
    </Page>
  );
}

// ─── Public API ─────────────────────────────────────────────────────────────────

interface DocumentPDFProps {
  document: DocType;
  company: Company;
  products?: Product[];
}

export function DocumentPDF({ document: doc, company, products = [] }: DocumentPDFProps) {
  const type = doc.type;
  let page;
  if (type === 'waste_transfer_note' || type === 'weighbridge_ticket') {
    page = <WasteDoc document={doc} company={company} products={products} />;
  } else if (type === 'delivery_note') {
    page = <DeliveryNotePDF document={doc} company={company} />;
  } else if (type === 'invoice') {
    page = <InvoicePDF document={doc} company={company} />;
  } else if (type === 'remittance_advice') {
    page = <RemittancePDF document={doc} company={company} />;
  } else {
    page = <InvoicePDF document={doc} company={company} />;
  }
  return <Document>{page}</Document>;
}

export const StandardDocumentPDF = DocumentPDF;
