// Real subject-specific question bank
// Each subject has its own set of varied MCQs with shuffled correct answers

export const QUESTION_BANK: Record<string, { question: string; options: string[]; correctAnswer: number }[]> = {
  'Computer Basics': [
    { question: 'Computer ਦਾ ਪਿਤਾ ਕਿਸ ਨੂੰ ਕਿਹਾ ਜਾਂਦਾ ਹੈ?', options: ['Bill Gates', 'Charles Babbage', 'Steve Jobs', 'Alan Turing'], correctAnswer: 1 },
    { question: 'Computer ਦਾ Brain ਕਿਸ ਨੂੰ ਕਿਹਾ ਜਾਂਦਾ ਹੈ?', options: ['RAM', 'Hard Disk', 'CPU', 'ROM'], correctAnswer: 2 },
    { question: 'ਹੇਠਾਂ ਵਿੱਚੋਂ Input Device ਕਿਹੜੀ ਹੈ?', options: ['Printer', 'Monitor', 'Keyboard', 'Speaker'], correctAnswer: 2 },
    { question: 'ਹੇਠਾਂ ਵਿੱਚੋਂ Output Device ਕਿਹੜੀ ਹੈ?', options: ['Mouse', 'Scanner', 'Monitor', 'Keyboard'], correctAnswer: 2 },
    { question: '1 KB = ?', options: ['1000 Bytes', '1024 Bytes', '512 Bytes', '2048 Bytes'], correctAnswer: 1 },
    { question: 'CPU ਦਾ Full Form ਕੀ ਹੈ?', options: ['Central Processing Unit', 'Computer Personal Unit', 'Central Process Unit', 'Control Processing Unit'], correctAnswer: 0 },
    { question: 'ਕੰਪਿਊਟਰ ਕਿੰਨੀਆਂ ਕਿਸਮਾਂ ਦੀਆਂ ਹੁੰਦੀਆਂ ਹਨ?', options: ['2', '3', '4', '5'], correctAnswer: 2 },
    { question: 'ALU ਦਾ Full Form ਕੀ ਹੈ?', options: ['Arithmetic Logic Unit', 'Application Logic Unit', 'Advanced Logic Unit', 'Auto Logic Unit'], correctAnswer: 0 },
  ],

  'Windows': [
    { question: 'Windows ਵਿੱਚ File Delete ਕਰਨ ਲਈ Shortcut?', options: ['Ctrl+D', 'Delete', 'Ctrl+Delete', 'Shift+A'], correctAnswer: 1 },
    { question: 'Permanently Delete ਲਈ?', options: ['Delete', 'Ctrl+Delete', 'Shift+Delete', 'Alt+Delete'], correctAnswer: 2 },
    { question: 'Windows Start Menu ਕਿਸ Button ਨਾਲ ਖੁਲਦਾ ਹੈ?', options: ['Alt', 'Windows Key', 'Ctrl', 'Shift'], correctAnswer: 1 },
    { question: 'Folder Rename Shortcut?', options: ['F1', 'F2', 'F3', 'F5'], correctAnswer: 1 },
    { question: 'Refresh Shortcut?', options: ['F2', 'F3', 'F5', 'F8'], correctAnswer: 2 },
    { question: 'Task Manager ਖੋਲ੍ਹਣ ਲਈ Shortcut?', options: ['Ctrl+Alt+Del', 'Ctrl+Shift+Esc', 'Alt+F4', 'Win+D'], correctAnswer: 1 },
    { question: 'Desktop ਦਿਖਾਉਣ ਲਈ Shortcut?', options: ['Win+D', 'Win+E', 'Win+R', 'Win+L'], correctAnswer: 0 },
  ],

  'MS Word': [
    { question: 'Save Shortcut?', options: ['Ctrl+S', 'Ctrl+P', 'Ctrl+C', 'Ctrl+X'], correctAnswer: 0 },
    { question: 'Copy Shortcut?', options: ['Ctrl+C', 'Ctrl+V', 'Ctrl+X', 'Ctrl+A'], correctAnswer: 0 },
    { question: 'Paste Shortcut?', options: ['Ctrl+P', 'Ctrl+V', 'Ctrl+S', 'Ctrl+R'], correctAnswer: 1 },
    { question: 'Bold Shortcut?', options: ['Ctrl+B', 'Ctrl+I', 'Ctrl+U', 'Ctrl+N'], correctAnswer: 0 },
    { question: 'Italic Shortcut?', options: ['Ctrl+I', 'Ctrl+B', 'Ctrl+U', 'Ctrl+M'], correctAnswer: 0 },
    { question: 'Underline Shortcut?', options: ['Ctrl+L', 'Ctrl+U', 'Ctrl+I', 'Ctrl+P'], correctAnswer: 1 },
    { question: 'Print Shortcut?', options: ['Ctrl+P', 'Ctrl+S', 'Ctrl+N', 'Ctrl+R'], correctAnswer: 0 },
    { question: 'New Document Shortcut?', options: ['Ctrl+N', 'Ctrl+O', 'Ctrl+T', 'Ctrl+L'], correctAnswer: 0 },
    { question: 'Select All Shortcut?', options: ['Ctrl+A', 'Ctrl+S', 'Ctrl+D', 'Ctrl+F'], correctAnswer: 0 },
    { question: 'Find Shortcut?', options: ['Ctrl+F', 'Ctrl+H', 'Ctrl+G', 'Ctrl+D'], correctAnswer: 0 },
  ],

  'MS Excel': [
    { question: 'Formula ਹਮੇਸ਼ਾ ਕਿਸ ਨਾਲ ਸ਼ੁਰੂ ਹੁੰਦਾ ਹੈ?', options: ['@', '=', '#', '*'], correctAnswer: 1 },
    { question: 'SUM Function ਕਿਸ ਲਈ ਵਰਤੀ ਜਾਂਦੀ ਹੈ?', options: ['Average', 'Addition', 'Count', 'Maximum'], correctAnswer: 1 },
    { question: 'Excel ਵਿੱਚ Cell Address ਦਾ ਉਦਾਹਰਨ?', options: ['1A', 'A1', 'AA', '11'], correctAnswer: 1 },
    { question: 'Workbook ਵਿੱਚ ਕੀ ਹੁੰਦਾ ਹੈ?', options: ['Page', 'Worksheet', 'Folder', 'Database'], correctAnswer: 1 },
    { question: 'Excel Extension?', options: ['.docx', '.xlsx', '.pptx', '.txt'], correctAnswer: 1 },
    { question: 'AutoSum Shortcut?', options: ['Alt+=', 'Ctrl+=', 'Shift+=', 'F4'], correctAnswer: 0 },
    { question: 'AVERAGE Function ਕੀ ਕਰਦਾ ਹੈ?', options: ['ਜੋੜ', 'ਔਸਤ', 'ਗਿਣਤੀ', 'ਵੱਧੋ-ਵੱਧ'], correctAnswer: 1 },
    { question: 'COUNT Function ਕੀ ਕਰਦਾ ਹੈ?', options: ['ਜੋੜ', 'ਔਸਤ', 'ਗਿਣਤੀ', 'ਘਟਾਓ'], correctAnswer: 2 },
  ],

  'MS PowerPoint': [
    { question: 'PowerPoint File Extension?', options: ['.docx', '.xlsx', '.pptx', '.pdf'], correctAnswer: 2 },
    { question: 'Slide Show Start ਕਰਨ ਲਈ?', options: ['F2', 'F5', 'F7', 'F9'], correctAnswer: 1 },
    { question: 'Current Slide ਤੋਂ Slide Show?', options: ['Shift+F5', 'Ctrl+F5', 'Alt+F5', 'F8'], correctAnswer: 0 },
    { question: 'PowerPoint ਕਿਸ ਲਈ ਵਰਤਿਆ ਜਾਂਦਾ ਹੈ?', options: ['Database', 'Presentation', 'Programming', 'Antivirus'], correctAnswer: 1 },
    { question: 'New Slide ਜੋੜਨ ਲਈ Shortcut?', options: ['Ctrl+M', 'Ctrl+N', 'Ctrl+S', 'Ctrl+D'], correctAnswer: 0 },
  ],

  'MS Publisher': [
    { question: 'Publisher ਦਾ ਮੁੱਖ ਉਦੇਸ਼?', options: ['Coding', 'Desktop Publishing', 'Video Editing', 'Accounting'], correctAnswer: 1 },
    { question: 'Publisher ਵਿੱਚ ਕੀ ਬਣਾਇਆ ਜਾ ਸਕਦਾ ਹੈ?', options: ['Visiting Card', 'Movie', 'Game', 'OS'], correctAnswer: 0 },
    { question: 'Publisher ਕਿਸ Suite ਦਾ ਹਿੱਸਾ ਹੈ?', options: ['Adobe', 'Microsoft Office', 'Google', 'Oracle'], correctAnswer: 1 },
  ],

  'Hardware Basics': [
    { question: 'RAM ਕਿਸ ਕਿਸਮ ਦੀ Memory ਹੈ?', options: ['Permanent', 'Temporary', 'External', 'Flash'], correctAnswer: 1 },
    { question: 'ROM ਦਾ Full Form?', options: ['Read Only Memory', 'Random Office Memory', 'Real Output Memory', 'Read Open Memory'], correctAnswer: 0 },
    { question: 'HDD ਦਾ Full Form?', options: ['Hard Disk Drive', 'High Disk Device', 'Hard Data Drive', 'Heavy Disk Drive'], correctAnswer: 0 },
    { question: 'SSD ਦੀ Speed HDD ਨਾਲੋਂ?', options: ['ਘੱਟ', 'ਬਰਾਬਰ', 'ਵੱਧ', 'ਕੋਈ ਨਹੀਂ'], correctAnswer: 2 },
    { question: 'Motherboard ਕੀ ਕਰਦਾ ਹੈ?', options: ['Internet ਚਲਾਉਂਦਾ', 'ਸਾਰੇ Components ਨੂੰ Connect ਕਰਦਾ', 'Virus ਹਟਾਉਂਦਾ', 'Printing ਕਰਦਾ'], correctAnswer: 1 },
    { question: 'USB ਦਾ Full Form?', options: ['Universal Serial Bus', 'Ultra Speed Bus', 'United System Bus', 'Universal System Box'], correctAnswer: 0 },
  ],

  'Internet': [
    { question: 'WWW ਦਾ Full Form?', options: ['World Wide Web', 'World Web Work', 'Wide Web World', 'Web Wide Work'], correctAnswer: 0 },
    { question: 'Browser ਦਾ ਉਦਾਹਰਨ?', options: ['Chrome', 'Excel', 'Word', 'Photoshop'], correctAnswer: 0 },
    { question: 'Email Symbol?', options: ['#', '@', '&', '%'], correctAnswer: 1 },
    { question: 'Search Engine ਦਾ ਉਦਾਹਰਨ?', options: ['Windows', 'Google', 'Excel', 'Linux'], correctAnswer: 1 },
    { question: 'URL ਦਾ Full Form?', options: ['Uniform Resource Locator', 'Universal Resource Link', 'User Reference Link', 'Uniform Record Link'], correctAnswer: 0 },
    { question: 'Internet ਦੀ Speed ਕਿਸ ਵਿੱਚ ਮਾਪੀ ਜਾਂਦੀ ਹੈ?', options: ['KB', 'Mbps', 'Volt', 'Watt'], correctAnswer: 1 },
    { question: 'WiFi ਕੀ ਹੈ?', options: ['Wired Network', 'Wireless Network', 'Software', 'Hardware Device'], correctAnswer: 1 },
  ],

  'Tally': [
    { question: 'Tally ਕਿਸ ਲਈ ਵਰਤਿਆ ਜਾਂਦਾ ਹੈ?', options: ['Programming', 'Accounting', 'Designing', 'Video Editing'], correctAnswer: 1 },
    { question: 'Company Create ਕਿੱਥੋਂ ਹੁੰਦੀ ਹੈ?', options: ['Gateway of Tally', 'Display', 'Reports', 'Import'], correctAnswer: 0 },
    { question: 'Voucher Entry Shortcut?', options: ['F5', 'F8', 'F10', 'Ctrl+F'], correctAnswer: 1 },
    { question: 'Purchase Voucher Shortcut?', options: ['F9', 'F8', 'F5', 'F4'], correctAnswer: 0 },
    { question: 'Sales Voucher Shortcut?', options: ['F8', 'F9', 'F5', 'F2'], correctAnswer: 0 },
    { question: 'Payment Voucher Shortcut?', options: ['F5', 'F6', 'F7', 'F8'], correctAnswer: 0 },
    { question: 'Receipt Voucher Shortcut?', options: ['F6', 'F5', 'F9', 'F7'], correctAnswer: 0 },
    { question: 'Tally Prime ਕਿਸ ਲਈ ਪ੍ਰਸਿੱਧ ਹੈ?', options: ['Video Editing', 'Accounting & GST Management', 'Programming', 'Networking'], correctAnswer: 1 },
  ],

  'Computer Hardware': [
    { question: 'CPU ਦਾ Full Form?', options: ['Central Processing Unit', 'Computer Personal Unit', 'Central Process Unit', 'Control Processing Unit'], correctAnswer: 0 },
    { question: 'RAM ਕਿਸ ਕਿਸਮ ਦੀ Memory ਹੈ?', options: ['Permanent', 'Temporary', 'External', 'Flash'], correctAnswer: 1 },
    { question: 'ROM ਦਾ Full Form?', options: ['Read Only Memory', 'Random Office Memory', 'Real Output Memory', 'Read Open Memory'], correctAnswer: 0 },
    { question: 'Motherboard ਕੀ ਕਰਦਾ ਹੈ?', options: ['Internet', 'ਸਾਰੇ Components ਨੂੰ Connect ਕਰਦਾ', 'Virus ਹਟਾਉਂਦਾ', 'Printing ਕਰਦਾ'], correctAnswer: 1 },
  ],

  'E-Learning': [
    { question: 'E-Learning ਕੀ ਹੈ?', options: ['ਸਿਰਫ਼ ਕਿਤਾਬਾਂ ਪੜ੍ਹਨਾ', 'ਇੰਟਰਨੈੱਟ ਰਾਹੀਂ ਸਿੱਖਿਆ', 'ਸਕੂਲ ਜਾਣਾ', 'ਟੀਵੀ ਦੇਖਣਾ'], correctAnswer: 1 },
    { question: 'Online Learning ਲਈ ਕੀ ਚਾਹੀਦਾ ਹੈ?', options: ['ਸਿਰਫ਼ ਕਲਮ', 'Internet Connection', 'ਸਿਰਫ਼ ਕਿਤਾਬ', 'ਕੁਝ ਨਹੀਂ'], correctAnswer: 1 },
  ],

  'E-Management': [
    { question: 'E-Management ਕੀ ਹੈ?', options: ['ਇਲੈਕਟ੍ਰਾਨਿਕ ਪ੍ਰਬੰਧਨ', 'ਮੈਨੂਅਲ ਪ੍ਰਬੰਧਨ', 'ਕਾਗਜ਼ ਪ੍ਰਬੰਧਨ', 'ਕੋਈ ਨਹੀਂ'], correctAnswer: 0 },
    { question: 'E-Management ਲਈ ਕੀ ਲੋੜੀਂਦਾ?', options: ['ਸਿਰਫ਼ ਕਲਮ', 'Computer ਅਤੇ Software', 'ਸਿਰਫ਼ ਕਾਗਜ਼', 'ਕੁਝ ਨਹੀਂ'], correctAnswer: 1 },
  ],

  'Internet': [
    { question: 'WWW ਦਾ Full Form?', options: ['World Wide Web', 'World Web Work', 'Wide Web World', 'Web Wide Work'], correctAnswer: 0 },
    { question: 'Browser ਦਾ ਉਦਾਹਰਨ?', options: ['Chrome', 'Excel', 'Word', 'Photoshop'], correctAnswer: 0 },
    { question: 'Email Symbol?', options: ['#', '@', '&', '%'], correctAnswer: 1 },
    { question: 'Search Engine?', options: ['Windows', 'Google', 'Excel', 'Linux'], correctAnswer: 1 },
  ],

  'MS-DOS': [
    { question: 'MS-DOS ਕੀ ਹੈ?', options: ['Operating System', 'Application', 'Game', 'Browser'], correctAnswer: 0 },
    { question: 'MS-DOS ਵਿੱਚ File Copy ਕਰਨ ਲਈ Command?', options: ['COPY', 'MOVE', 'DEL', 'REN'], correctAnswer: 0 },
    { question: 'Directory ਬਦਲਣ ਲਈ Command?', options: ['CD', 'MD', 'RD', 'DIR'], correctAnswer: 0 },
    { question: 'File ਹਟਾਉਣ ਲਈ Command?', options: ['DEL', 'COPY', 'DIR', 'CD'], correctAnswer: 0 },
  ],

  'MS-Access': [
    { question: 'MS-Access ਕੀ ਹੈ?', options: ['Database Management System', 'Word Processor', 'Browser', 'Game'], correctAnswer: 0 },
    { question: 'Access ਵਿੱਚ ਅੰਕੜੇ ਕਿੱਥੇ ਸਟੋਰ ਹੁੰਦੇ?', options: ['Table', 'Slide', 'Page', 'Cell'], correctAnswer: 0 },
  ],

  'MS Paint': [
    { question: 'MS Paint ਕਿਸ ਲਈ ਵਰਤਿਆ ਜਾਂਦਾ?', options: ['ਚਿੱਤਰ ਬਣਾਉਣ', 'ਅੰਕੜੇ ਰੱਖਣ', 'ਪ੍ਰਸਤੁਤੀ', 'ਪ੍ਰੋਗ੍ਰਾਮਿੰਗ'], correctAnswer: 0 },
    { question: 'Paint ਵਿੱਚ ਰੰਗ ਭਰਨ ਲਈ Tool?', options: ['Fill Color', 'Eraser', 'Select', 'Crop'], correctAnswer: 0 },
  ],

  'HTML': [
    { question: 'HTML ਦਾ Full Form?', options: ['HyperText Markup Language', 'High Text Modern Language', 'Hyper Transfer Modern Language', 'Home Tool Markup Language'], correctAnswer: 0 },
    { question: 'HTML ਵਿੱਚ Heading ਲਈ Tag?', options: ['<h1>', '<p>', '<div>', '<span>'], correctAnswer: 0 },
    { question: 'HTML ਵਿੱਚ Link ਲਈ Tag?', options: ['<a>', '<link>', '<href>', '<url>'], correctAnswer: 0 },
    { question: 'HTML ਵਿੱਚ Image ਲਈ Tag?', options: ['<img>', '<image>', '<pic>', '<src>'], correctAnswer: 0 },
  ],

  'CSS': [
    { question: 'CSS ਦਾ Full Form?', options: ['Cascading Style Sheets', 'Computer Style Sheets', 'Creative Style System', 'Colorful Style Sheets'], correctAnswer: 0 },
    { question: 'CSS ਵਿੱਚ ਰੰਗ ਕਿਵੇਂ ਦਿੱਤਾ ਜਾਂਦਾ?', options: ['color:', 'bg:', 'background:', 'fill:'], correctAnswer: 0 },
  ],

  'JavaScript': [
    { question: 'JavaScript ਕਿਸ ਲਈ ਵਰਤੀ ਜਾਂਦੀ?', options: ['Styling', 'Interactivity', 'Database', 'Printing'], correctAnswer: 1 },
    { question: 'JavaScript ਵਿੱਚ Variable ਬਣਾਉਣ ਲਈ?', options: ['var', 'int', 'string', 'dim'], correctAnswer: 0 },
  ],

  'React': [
    { question: 'React ਕੀ ਹੈ?', options: ['Database', 'JavaScript Library', 'OS', 'Browser'], correctAnswer: 1 },
    { question: 'React ਵਿੱਚ Component ਕੀ ਹੈ?', options: ['UI ਦਾ ਹਿੱਸਾ', 'Database', 'Server', 'Hardware'], correctAnswer: 0 },
  ],

  'Node.js': [
    { question: 'Node.js ਕੀ ਹੈ?', options: ['Frontend Framework', 'JavaScript Runtime', 'Database', 'OS'], correctAnswer: 1 },
    { question: 'Node.js ਕਿੱਥੇ ਚੱਲਦੀ?', options: ['Browser', 'Server', 'Mobile', 'Printer'], correctAnswer: 1 },
  ],

  'Express': [
    { question: 'Express.js ਕੀ ਹੈ?', options: ['Web Framework', 'Database', 'OS', 'Browser'], correctAnswer: 0 },
    { question: 'Express ਕਿਸ ਭਾਸ਼ਾ ਲਈ ਹੈ?', options: ['Python', 'JavaScript', 'Java', 'C++'], correctAnswer: 1 },
  ],

  'MongoDB': [
    { question: 'MongoDB ਕਿਸ ਕਿਸਮ ਦਾ Database ਹੈ?', options: ['SQL', 'NoSQL', 'Excel', 'Text'], correctAnswer: 1 },
    { question: 'MongoDB ਵਿੱਚ ਅੰਕੜੇ ਕਿਸ ਫਾਰਮੈਟ ਵਿੱਚ?', options: ['XML', 'JSON', 'CSV', 'TXT'], correctAnswer: 1 },
  ],

  'Photoshop': [
    { question: 'Photoshop ਕਿਸ ਲਈ ਵਰਤਿਆ ਜਾਂਦਾ?', options: ['Accounting', 'Photo Editing', 'Programming', 'Networking'], correctAnswer: 1 },
    { question: 'Photoshop ਕਿਸ ਕੰਪਨੀ ਦਾ?', options: ['Microsoft', 'Adobe', 'Google', 'Apple'], correctAnswer: 1 },
  ],

  'Illustrator': [
    { question: 'Illustrator ਕੀ ਬਣਾਉਣ ਲਈ?', options: ['Vector Graphics', 'Database', 'Music', 'Video'], correctAnswer: 0 },
    { question: 'Illustrator ਕਿਸ ਕੰਪਨੀ ਦਾ?', options: ['Microsoft', 'Adobe', 'Google', 'Apple'], correctAnswer: 1 },
  ],

  'CorelDRAW': [
    { question: 'CorelDRAW ਕੀ ਹੈ?', options: ['Vector Graphics Editor', 'Database', 'OS', 'Browser'], correctAnswer: 0 },
    { question: 'CorelDRAW ਵਿੱਚ Logo ਬਣਾਉਣ ਲਈ Tool?', options: ['Pen Tool', 'Crop', 'Eraser', 'Zoom'], correctAnswer: 0 },
  ],

  'InDesign': [
    { question: 'InDesign ਕੀ ਹੈ?', options: ['Page Layout Software', 'Database', 'OS', 'Browser'], correctAnswer: 0 },
    { question: 'InDesign ਕਿਸ ਕੰਪਨੀ ਦਾ?', options: ['Microsoft', 'Adobe', 'Google', 'Apple'], correctAnswer: 1 },
  ],

  'Branding': [
    { question: 'Branding ਕੀ ਹੈ?', options: ['ਬ੍ਰਾਂਡ ਬਣਾਉਣ ਦੀ ਪ੍ਰਕਿਰਿਆ', 'Programming', 'Networking', 'Accounting'], correctAnswer: 0 },
    { question: 'Logo Branding ਦਾ ਹਿੱਸਾ ਹੈ?', options: ['ਹਾਂ', 'ਨਹੀਂ', 'ਸ਼ਾਇਦ', 'ਕੋਈ ਨਹੀਂ'], correctAnswer: 0 },
  ],

  'UI Basics': [
    { question: 'UI ਦਾ Full Form?', options: ['User Interface', 'Universal Input', 'User Input', 'Universal Interface'], correctAnswer: 0 },
    { question: 'UI Design ਕੀ ਹੈ?', options: ['ਯੂਜ਼ਰ ਇੰਟਰਫੇਸ ਡਿਜ਼ਾਈਨ', 'Database Design', 'OS Design', 'Network Design'], correctAnswer: 0 },
  ],

  'Tally Prime': [
    { question: 'Tally Prime ਕੀ ਹੈ?', options: ['Accounting Software', 'Game', 'Browser', 'OS'], correctAnswer: 0 },
    { question: 'Tally Prime ਵਿੱਚ Company ਬਣਾਉਣ ਲਈ?', options: ['Gateway of Tally', 'Reports', 'Display', 'Import'], correctAnswer: 0 },
    { question: 'Sales Voucher Shortcut?', options: ['F8', 'F9', 'F5', 'F2'], correctAnswer: 0 },
  ],

  'GST': [
    { question: 'GST ਦਾ Full Form?', options: ['Goods and Services Tax', 'General Sales Tax', 'Global Service Tax', 'Goods Sales Tax'], correctAnswer: 0 },
    { question: 'GST ਕਿੰਨੀਆਂ ਕਿਸਮਾਂ ਦੀ ਹੈ?', options: ['2', '3', '4', '5'], correctAnswer: 2 },
  ],

  'Inventory Management': [
    { question: 'Inventory Management ਕੀ ਹੈ?', options: ['ਸਟਾਕ ਪ੍ਰਬੰਧਨ', 'Programming', 'Designing', 'Networking'], correctAnswer: 0 },
    { question: 'Inventory ਦਾ ਮਤਲਬ?', options: ['ਸਟਾਕ/ਅਸੀਸ', 'ਕਰਮਚਾਰੀ', 'ਮਕਾਨ', 'ਪੈਸੇ'], correctAnswer: 0 },
  ],

  'Financial Accounting': [
    { question: 'Financial Accounting ਕੀ ਹੈ?', options: ['ਵਿੱਤੀ ਲੇਖਾ', 'Programming', 'Designing', 'Networking'], correctAnswer: 0 },
    { question: 'Double Entry System ਕਿਸਨੇ ਬਣਾਇਆ?', options: ['Luca Pacioli', 'Bill Gates', 'Steve Jobs', 'Alan Turing'], correctAnswer: 0 },
  ],

  'Income Tax': [
    { question: 'Income Tax ਕੀ ਹੈ?', options: ['ਆਮਦਨੀ ਟੈਕਸ', 'Sales Tax', 'Property Tax', 'Road Tax'], correctAnswer: 0 },
    { question: 'Income Tax Return ਕੀ ਹੈ?', options: ['ਟੈਕਸ ਰਿਟਰਨ', 'Loan', 'Bill', 'Invoice'], correctAnswer: 0 },
  ],

  'GST Returns': [
    { question: 'GST Return ਕੀ ਹੈ?', options: ['GST ਰਿਟਰਨ ਫਾਈਲ', 'Loan', 'Bill', 'Invoice'], correctAnswer: 0 },
    { question: 'GST Return ਕਿੰਨੇ ਪ੍ਰਕਾਰ ਦੇ?', options: ['2', '3', '4', '5'], correctAnswer: 2 },
  ],

  'TDS': [
    { question: 'TDS ਦਾ Full Form?', options: ['Tax Deducted at Source', 'Total Deduction System', 'Tax Direct Source', 'Total Direct Sales'], correctAnswer: 0 },
    { question: 'TDS ਕੌਣ ਕੱਟਦਾ?', options: ['ਭੁਗਤਾਨ ਕਰਤਾ', 'ਪ੍ਰਾਪਤਕਰਤਾ', 'ਬੈਂਕ', 'ਸਰਕਾਰ'], correctAnswer: 0 },
  ],
}

// Fallback questions for subjects not in the bank - varied and unique
export const FALLBACK_QUESTIONS = [
  { question: 'ਕੰਪਿਊਟਰ ਦੀ ਫੁੱਲ ਫਾਰਮ CPU ਕੀ ਹੈ?', options: ['Central Processing Unit', 'Computer Print Unit', 'Control Power Unit', 'Central Print Unit'], correctAnswer: 0 },
  { question: 'ਕੰਪਿਊਟਰ ਵਿੱਚ ਅੰਕੜੇ ਕਿੱਥੇ ਸੰਭਾਲੇ ਜਾਂਦੇ?', options: ['Monitor', 'Hard Disk', 'Keyboard', 'Mouse'], correctAnswer: 1 },
  { question: 'ਕੰਪਿਊਟਰ ਦੀ ਮੈਮੋਰੀ ਕਿੰਨੀਆਂ ਕਿਸਮਾਂ ਦੀ ਹੁੰਦੀ?', options: ['1', '2', '3', '4'], correctAnswer: 1 },
  { question: 'ਕੰਪਿਊਟਰ ਦਾ ਸਭ ਤੋਂ ਛੋਟਾ ਹਿੱਸਾ ਕੀ ਹੈ?', options: ['Bit', 'Byte', 'KB', 'MB'], correctAnswer: 0 },
  { question: '1 Byte = ਕਿੰਨੇ Bits?', options: ['4', '8', '16', '32'], correctAnswer: 1 },
  { question: 'ਕੰਪਿਊਟਰ ਪ੍ਰੋਗਰਾਮ ਕੀ ਹੈ?', options: ['ਹਾਰਡਵੇਅਰ', 'ਸੌਫਟਵੇਅਰ', 'ਮਾਊਸ', 'ਕੀਬੋਰਡ'], correctAnswer: 1 },
  { question: 'ਕੰਪਿਊਟਰ ਕਿਸ ਭਾਸ਼ਾ ਨੂੰ ਸਮਝਦਾ?', options: ['Punjabi', 'English', 'Binary (0 ਅਤੇ 1)', 'Hindi'], correctAnswer: 2 },
  { question: 'ਕੰਪਿਊਟਰ ਦੀ ਸਪੀਡ ਕਿਸ ਵਿੱਚ ਮਾਪੀ ਜਾਂਦੀ?', options: ['KB', 'GHz', 'Volt', 'Watt'], correctAnswer: 1 },
  { question: 'ਕੰਪਿਊਟਰ ਦਾ ਸਕ੍ਰੀਨ ਕੀ ਕਹਾਉਂਦਾ?', options: ['Monitor', 'Printer', 'Scanner', 'Speaker'], correctAnswer: 0 },
  { question: 'ਕੰਪਿਊਟਰ ਦਾ ਮਾਊਸ ਕੀ ਹੈ?', options: ['Input Device', 'Output Device', 'Storage', 'Software'], correctAnswer: 0 },
  { question: 'ਕੰਪਿਊਟਰ ਦਾ ਕੀਬੋਰਡ ਕਿੰਨੇ keys ਦਾ ਹੁੰਦਾ?', options: ['101', '104', '108', 'ਸਾਰੇ ਸਹੀ'], correctAnswer: 3 },
  { question: 'USB ਦਾ ਫੁੱਲ ਫਾਰਮ?', options: ['Universal Serial Bus', 'Ultra Speed Bus', 'United System Bus', 'Universal System Box'], correctAnswer: 0 },
  { question: 'ਕੰਪਿਊਟਰ ਦਾ OS ਕੀ ਹੈ?', options: ['Operating System', 'Open Software', 'Output System', 'Office Software'], correctAnswer: 0 },
  { question: 'ਕੰਪਿਊਟਰ ਦਾ ਸਭ ਤੋਂ ਵੱਡਾ ਫਾਇਦਾ?', options: ['ਸਪੀਡ', 'ਮਹਿੰਗਾ', 'ਭਾਰੀ', 'ਮੁਸ਼ਕਲ'], correctAnswer: 0 },
  { question: 'ਕੰਪਿਊਟਰ ਦਾ ਵਾਇਰਸ ਕੀ ਹੈ?', options: ['ਸੌਫਟਵੇਅਰ', 'ਹਾਰਡਵੇਅਰ', 'ਬੀਮਾਰੀ', 'ਕੁਝ ਨਹੀਂ'], correctAnswer: 0 },
  { question: 'ਕੰਪਿਊਟਰ ਦਾ ਪਾਸਵਰਡ ਕਿੱਥੇ ਸੰਭਾਲਿਆ ਜਾਂਦਾ?', options: ['RAM', 'Hard Disk', 'CPU', 'Monitor'], correctAnswer: 1 },
  { question: 'ਕੰਪਿਊਟਰ ਦਾ ਬੈਕਅੱਪ ਕੀ ਹੈ?', options: ['ਅੰਕੜੇ ਦੀ ਕਾਪੀ', 'ਡਿਲੀਟ', 'ਫਾਰਮੈਟ', 'ਕੁਝ ਨਹੀਂ'], correctAnswer: 0 },
  { question: 'ਕੰਪਿਊਟਰ ਦਾ ਪ੍ਰਿੰਟਰ ਕੀ ਹੈ?', options: ['Input Device', 'Output Device', 'Storage', 'Software'], correctAnswer: 1 },
  { question: 'ਕੰਪਿਊਟਰ ਦਾ ਸਕੈਨਰ ਕੀ ਹੈ?', options: ['Input Device', 'Output Device', 'Storage', 'Software'], correctAnswer: 0 },
]

// Generate questions for a list of subjects - GUARANTEED NO DUPLICATES
export function generateQuestionsForSubjects(subjects: string[]): any[] {
  const questions: any[] = []
  const usedQuestions = new Set<string>() // Track used question texts
  let qNum = 0
  const MAX_QUESTIONS = 20

  // Calculate questions per subject (max 20 total)
  const qPerSubject = Math.max(1, Math.floor(MAX_QUESTIONS / subjects.length))

  for (const subject of subjects) {
    if (questions.length >= MAX_QUESTIONS) break

    let subjectQuestions = QUESTION_BANK[subject]

    if (!subjectQuestions) {
      const key = Object.keys(QUESTION_BANK).find(
        (k) => k.toLowerCase() === subject.toLowerCase()
      )
      if (key) subjectQuestions = QUESTION_BANK[key]
    }

    if (!subjectQuestions || subjectQuestions.length === 0) {
      subjectQuestions = FALLBACK_QUESTIONS
    }

    // Shuffle and pick ONLY unique questions
    const shuffled = [...subjectQuestions].sort(() => Math.random() - 0.5)
    let picked = 0
    for (const q of shuffled) {
      if (picked >= qPerSubject || questions.length >= MAX_QUESTIONS) break
      // Skip if this question was already used
      if (usedQuestions.has(q.question)) continue
      usedQuestions.add(q.question)

      qNum++
      const correctText = q.options[q.correctAnswer]
      const shuffledOpts = [...q.options].sort(() => Math.random() - 0.5)
      const newCorrect = shuffledOpts.indexOf(correctText)

      questions.push({
        id: `q${qNum}`,
        question: q.question,
        options: shuffledOpts,
        correctAnswer: newCorrect,
        marks: Math.floor(100 / MAX_QUESTIONS),
      })
      picked++
    }
  }

  return questions
}
