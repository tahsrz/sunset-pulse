'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, BookOpen, Check, Copy, FileUp, Link2Off, QrCode, RefreshCw, X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { parseExport, maxExportBytes, type FolioExport, type Publication } from '@/lib/flipbooks/contract';
import styles from './Publisher.module.css';

async function api(method = 'GET', data?: unknown) {
  const response = await fetch('/api/admin/flipbooks', {
    method, cache: 'no-store',
    headers: data ? { 'Content-Type': 'application/json' } : {},
    body: data ? JSON.stringify(data) : undefined,
  });
  const result = await response.json();
  if (!response.ok) throw new Error(response.status === 403 ? 'Marketing access is required.' :
    result.message || 'Could not update this link.');
  return result;
}

const key = ({ token, revision }: Publication) => ({ token, revision });
const pathFor = (book: Publication) => '/books/' + book.token;
const urlFor = (book: Publication) => new URL(pathFor(book), window.location.origin).href;

export default function Publisher() {
  const input = useRef<HTMLInputElement>(null);
  const [books, setBooks] = useState<Publication[]>([]);
  const [upload, setUpload] = useState<FolioExport>();
  const [title, setTitle] = useState('');
  const [replace, setReplace] = useState<Publication>();
  const [days, setDays] = useState(30);
  const [status, setStatus] = useState('Loading links…');
  const [error, setError] = useState('');
  const [qr, setQr] = useState('');
  const [copied, setCopied] = useState('');
  const [local, setLocal] = useState(false);
  const [drag, setDrag] = useState(false);
  const busy = Boolean(status);

  useEffect(() => {
    let active = true;
    setLocal(['localhost', '127.0.0.1', '[::1]'].includes(location.hostname));
    api().then(rows => { if (active) setBooks(rows); })
      .catch(e => { if (active) setError(e.message); })
      .finally(() => { if (active) setStatus(''); });
    return () => { active = false; };
  }, []);

  function reset() {
    setUpload(undefined);
    setTitle('');
    setReplace(undefined);
    setError('');
    setDays(30);
  }

  async function choose(file?: File) {
    if (!file || busy) return;
    setStatus('Checking export…');
    setError('');
    try {
      if (file.size > maxExportBytes) throw new Error('Choose a Folio export smaller than 128 MB.');
      const book = parseExport(await file.text());
      setUpload(book);
      setTitle(replace?.title || book.name.replace(/\.pdf$/i, '').slice(0, 120));
    } catch (e) {
      setError(e instanceof SyntaxError ? 'This export is incomplete.' : (e as Error).message);
    } finally { setStatus(''); }
  }

  async function publish() {
    if (!upload || busy) return;
    setError('');
    const batch = crypto.randomUUID();
    try {
      const count = upload.pages.length;
      for (const page of upload.pages) {
        setStatus(`Uploading page ${page.number} of ${count}…`);
        await api('PUT', { batch, page });
      }
      setStatus('Publishing…');
      const saved: Publication = await api('POST', { batch, count, title, days, replace: replace && key(replace) });
      setBooks(rows => [saved, ...rows.filter(row => row.token !== saved.token)]);
      setQr('');
      setCopied('');
      reset();
    } catch (e) {
      setError((e as Error).message);
    } finally { setStatus(''); }
  }

  async function remove(book: Publication) {
    if (!confirm(`Unpublish “${book.title}”? Anyone using this link will lose access. This cannot recall downloaded copies.`)) return;
    setStatus('Unpublishing…');
    setError('');
    try {
      await api('DELETE', key(book));
      setBooks(rows => rows.filter(row => row.token !== book.token));
      if (replace?.token === book.token) reset();
    } catch (e) { setError((e as Error).message); }
    finally { setStatus(''); }
  }

  async function copy(book: Publication) {
    try {
      await navigator.clipboard.writeText(urlFor(book));
      setCopied(book.token);
      setTimeout(() => setCopied(current => current === book.token ? '' : current), 2200);
    } catch { setError('Open the reader and copy its address from the browser.'); }
  }

  return (
    <main className={styles.shell}>
      <header><BookOpen size={26} /> Sunset Pulse <span>/</span> <a href="/admin/marketing">Marketing</a></header>
      <div className={styles.body}>
        <h1>Share flipbooks</h1>
        <p>Publish a finished Folio export and send one link to your client.</p>
        {local && <aside>Local preview · These links only work on this computer.</aside>}
        {error && <aside role="alert">{error}</aside>}
        <div className={styles.columns}>
          <section className={styles.panel}>
            <h2>{replace ? 'Replace flipbook' : 'New flipbook'}
              {(upload || replace) && <button disabled={busy} aria-label="Cancel import" onClick={reset}><X size={17} /></button>}
            </h2>
            {replace && <p>The link to “{replace.title}” will stay the same. Publishing resets its expiration.</p>}
            <input type="file" ref={input} accept=".html,text/html" hidden
              onChange={e => { void choose(e.target.files?.[0]); e.currentTarget.value = ''; }} />
            {upload ? <form onSubmit={e => { e.preventDefault(); void publish(); }}>
              <div className={styles.preview}>
                <img src={upload.pages[0].image} alt="First page" />
                <div><b>{upload.name}</b><p>{upload.pages.length} pages</p></div>
              </div>
              <label>Client-facing title<input required value={title} maxLength={120} disabled={busy}
                onChange={e => setTitle(e.target.value)} /></label>
              <label>Link expires<select value={days} disabled={busy} onChange={e => setDays(Number(e.target.value))}>
                <option value={7}>In 7 days</option><option value={30}>In 30 days</option>
                <option value={90}>In 90 days</option><option value={365}>In a year</option>
                <option value={0}>When unpublished</option>
              </select></label>
              <p>Anyone with the link can read and forward it. Only share material approved for distribution.</p>
              <button className={styles.primary} disabled={busy || !title.trim()}>{status || (replace ? 'Publish replacement' : 'Create link')}</button>
            </form> : <>
              <button className={styles.drop} data-drag={drag} disabled={busy}
                onDragOver={e => { e.preventDefault(); setDrag(true); }}
                onDragLeave={() => setDrag(false)}
                onDrop={e => { e.preventDefault(); setDrag(false); void choose(e.dataTransfer.files[0]); }}
                onClick={() => input.current?.click()}>
                <FileUp size={28} /><strong>Choose a Folio export</strong><span>or drop an HTML file here</span>
              </button>
              <p>In Folio, select <b>Export flipbook</b>. Bring the downloaded HTML file here. The PDF stays on your device.</p>
            </>}
            <span role="status">{status && !upload ? status : ''}</span>
          </section>
          <section className={styles.library}>
            <h2>Active links <span>{books.length}</span></h2>
            {!books.length && !busy && <div className={styles.empty}><BookOpen size={32} />
              <strong>No active links</strong><p>Your published flipbooks will appear here.</p></div>}
            {books.map(book => (
              <article key={book.token}>
                <h3><a href={pathFor(book)} target="_blank" rel="noreferrer">{book.title} <ArrowUpRight size={17} /></a></h3>
                <p>{book.count} pages · {book.expires ? 'Expires ' + new Date(book.expires).toLocaleDateString() : 'No expiration'}</p>
                <div className={styles.buttons}>
                  <button className={styles.primary} onClick={() => copy(book)}>
                    {copied === book.token ? <><Check />Copied</> : <><Copy />Copy link</>}</button>
                  <button onClick={() => setQr(qr === book.token ? '' : book.token)} aria-expanded={qr === book.token}><QrCode />QR code</button>
                  <button disabled={busy} onClick={() => { reset(); setReplace(book); window.scrollTo(0,0); }}><RefreshCw />Replace</button>
                  <button disabled={busy} onClick={() => remove(book)}><Link2Off />Unpublish</button>
                </div>
                {qr === book.token && <div className={styles.code}>
                  <QRCodeSVG value={urlFor(book)} size={172} marginSize={4} level="M" />
                  <input aria-label="Reader URL" value={urlFor(book)} readOnly onFocus={e => e.target.select()} />
                  <button onClick={e => {
                    const svg = e.currentTarget.parentElement!.querySelector('svg')!;
                    const a = document.createElement('a');
                    a.href = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg));
                    a.download = 'sunset-pulse-qr.svg';
                    a.click();
                  }}>Download QR code</button>
                </div>}
              </article>
            ))}
          </section>
        </div>
      </div>
    </main>
  );
}
