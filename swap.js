const fs = require('fs');
const file = 'c:/Users/Mihir/Downloads/klarityedge/src/app/page.tsx';
let content = fs.readFileSync(file, 'utf8');
const lines = content.split('\n');
const heroStart = lines.findIndex(l => l.includes('<section className="w-full flex flex-col items-center justify-center'));
const heroEnd = lines.findIndex((l, i) => i > heroStart && l.includes('</section>'));
const solStart = lines.findIndex(l => l.includes('{/* Our Solutions Section */}'));
const solEnd = lines.findIndex((l, i) => i > solStart && l.includes('</section>'));
if (heroStart !== -1 && solStart !== -1) {
  const solBlock = lines.splice(solStart, solEnd - solStart + 1);
  lines.splice(heroStart, 0, ...solBlock, '');
  content = lines.join('\n');
  content = content.replace('min-h-[80vh]', 'py-16 mt-20');
  content = content.replace('text-5xl md:text-7xl', 'text-4xl md:text-5xl');
  content = content.replace('text-xl md:text-2xl mb-10 max-w-2xl', 'text-lg md:text-xl mb-6 max-w-2xl');
  content = content.replace('px-8 py-4 rounded-full bg-primary', 'px-6 py-3 rounded-full bg-primary');
  content = content.replace('px-8 py-4 rounded-full bg-gray-100', 'px-6 py-3 rounded-full bg-gray-100');
  fs.writeFileSync(file, content);
  console.log('Successfully swapped and reduced hero');
} else {
  console.log('Sections not found');
}
