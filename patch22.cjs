const fs = require('fs');
let code = fs.readFileSync('src/components/GigDetails.tsx', 'utf8');

code = code.replace(
  /import \{ X, MapPin, Edit, Trash2, Eye, Users \} from 'lucide-react';/,
  "import { X, MapPin, Edit, Trash2, Eye, Users, Share2 } from 'lucide-react';"
);

const shareAction = `
  const handleShare = async () => {
    const shareData = {
      title: \`Gig: \${gig.title}\`,
      text: \`Check out this gig: \${gig.title} in \${gig.location}\`,
      url: window.location.href,
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        console.error('Error sharing:', err);
      }
    } else {
      navigator.clipboard.writeText(\`\${shareData.text} - \${shareData.url}\`);
      alert("Link copied to clipboard!");
    }
  };
`;

code = code.replace(
  /  const handleDragEnd = \(event: any, info: any\) => \{/,
  shareAction + '\n  const handleDragEnd = (event: any, info: any) => {'
);

const shareButton = `
        <button onClick={handleShare} className="absolute top-4 right-4 p-2 bg-white/20 hover:bg-white/40 rounded-full text-white transition-colors">
          <Share2 className="w-5 h-5" />
        </button>
`;

code = code.replace(
  /        <button onClick=\{onClose\} className="absolute top-4 left-4 p-2 bg-white\/20 rounded-full text-white"><X \/><\/button>/,
  `        <button onClick={onClose} className="absolute top-4 left-4 p-2 bg-white/20 rounded-full text-white"><X /></button>` + shareButton
);

fs.writeFileSync('src/components/GigDetails.tsx', code);
