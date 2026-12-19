import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { runInNewContext } from 'node:vm'

const script = readFileSync(new URL('./Code.gs', import.meta.url), 'utf8')
const defaultHeaders = ['Timestamp', 'Your Name?', 'Attendance', 'Guests', 'Message']

function setup({ properties = { SPREADSHEET_ID: 'sheet-id', SHEET_NAME: 'Responses' }, headers = defaultHeaders, missingSheet = false } = {}) {
  const rows = []
  let releases = 0
  const sheet = {
    getRange: (...args) => {
      assert.deepEqual(args, [1, 1, 1, 5])
      return { getValues: () => [headers] }
    },
    appendRow: (row) => rows.push(Array.from(row)),
  }
  const context = {
    PropertiesService: { getScriptProperties: () => ({ getProperty: (key) => properties[key] }) },
    SpreadsheetApp: {
      openById: (id) => {
        assert.equal(id, 'sheet-id')
        return { getSheetByName: (name) => {
          assert.equal(name, 'Responses')
          return missingSheet ? null : sheet
        } }
      },
    },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() { releases++ } }) },
    ContentService: {
      MimeType: { JSON: 'json' },
      createTextOutput: (body) => ({ setMimeType: () => JSON.parse(body) }),
    },
    console: { error() {} },
  }
  runInNewContext(script, context)
  return {
    rows,
    releases: () => releases,
    post: (data) => context.doPost({ postData: { contents: JSON.stringify(data) } }),
  }
}

const valid = { name: 'Guest', attending: 'yes', guests: 3, note: '', lang: 'en', website: '' }

test('writes the five expected columns and preserves the existing attendance values', () => {
  for (const [attending, expected] of [
    ['yes', "Yes,  we'll be there"],
    ['maybe', 'No sure, but we will try!'],
    ['no', "Sorry, can't make it"],
  ]) {
    const app = setup()
    assert.equal(app.post({ ...valid, attending }).ok, true)
    const row = app.rows[0]
    assert.equal(row.length, 5)
    assert.equal(Object.prototype.toString.call(row[0]), '[object Date]')
    assert.deepEqual(row.slice(1), ['Guest', expected, attending === 'no' ? '' : 3, ''])
    assert.equal(app.releases(), 1)
  }
})

test('preserves a full 1000-character message plus greeting', () => {
  const app = setup()
  const message = 'Dear Vedang & Mrunmayee,\n\n' + 'x'.repeat(1000)
  assert.equal(app.post({ ...valid, note: message }).ok, true)
  assert.equal(app.rows[0][4], message)
})

test('rejects invalid attendance, oversized messages and invalid guest counts', () => {
  const app = setup()
  for (const input of [
    { attending: 'toString' },
    { note: 'x'.repeat(1101) },
    { guests: 7 },
  ]) {
    assert.equal(app.post({ ...valid, ...input }).error, 'invalid')
  }
  assert.equal(app.rows.length, 0)
})

test('rejects missing configuration, missing tabs and unexpected headers without writing', () => {
  for (const options of [
    { properties: {} },
    { missingSheet: true },
    { headers: ['Timestamp', 'Wrong column', 'Attendance', 'Guests', 'Message'] },
  ]) {
    const app = setup(options)
    assert.equal(app.post(valid).error, 'server')
    assert.equal(app.rows.length, 0)
    assert.equal(app.releases(), 1)
  }
})
