const potrace = require('potrace');
const fs = require('fs');

potrace.trace('public/shivaan-logo.jpg', function(err, svg) {
  if (err) throw err;
  fs.writeFileSync('public/shivaan-logo-accurate.svg', svg);
  console.log("SVG Generated!");
});
