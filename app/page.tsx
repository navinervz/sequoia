export default function Root() {
  return (
    <html lang="en">
      <head>
        <meta httpEquiv="refresh" content="0; url=en/" />
        
        <script dangerouslySetInnerHTML={{ __html: "var l=(navigator.language||'').toLowerCase().indexOf('fa')===0?'fa':'en';location.replace(l+'/'+location.search);" }} />
      </head>
      <body><a href="en/">Sequoia Interior Millwork</a></body>
    </html>
  );
}
