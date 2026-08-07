'use client'

import React, { useState, useRef, useEffect } from 'react'
import { useAppStore } from '@/lib/store'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Sparkles,
  Send,
  Volume2,
  VolumeX,
  X,
  ChevronRight,
  Bot,
  User,
} from 'lucide-react'

type Message = {
  id: string
  sender: 'user' | 'zarvis'
  text: string
  timestamp: Date
}

type ExcelOption = 'vlookup' | 'pivot' | 'formula' | 'conditional' | 'macro' | 'chart'

const EXCEL_EXPLANATIONS: Record<ExcelOption, {
  punjabi: string
  english: string
  hindi: string
}> = {
  vlookup: {
    punjabi: "VLOOKUP (ਵਰਟੀਕਲ ਲੁੱਕਅੱਪ) MS Excel ਦਾ ਇੱਕ ਬਹੁਤ ਹੀ ਮਹੱਤਵਪੂਰਨ ਫਾਰਮੂਲਾ ਹੈ। ਇਸਦੀ ਵਰਤੋਂ ਕਿਸੇ ਟੇਬਲ ਦੇ ਪਹਿਲੇ ਕਾਲਮ ਵਿੱਚ ਕਿਸੇ ਖਾਸ ਵੈਲਯੂ (value) ਨੂੰ ਲੱਭਣ ਅਤੇ ਉਸਦੇ ਸਾਹਮਣੇ ਵਾਲੇ ਦੂਜੇ ਕਾਲਮਾਂ ਵਿੱਚੋਂ ਉਸਦੀ ਸਬੰਧਤ ਵੈਲਯੂ ਪ੍ਰਾਪਤ ਕਰਨ ਲਈ ਕੀਤੀ ਜਾਂਦੀ ਹੈ। ਉਦਾਹਰਨ ਲਈ: `=VLOOKUP(lookup_value, table_array, col_index_num, [range_lookup])`। ਇਹ ਵੱਡੇ ਡੇਟਾਸੈਟਸ ਵਿੱਚੋਂ ਰਿਕਾਰਡ ਲੱਭਣ ਲਈ ਸਭ ਤੋਂ ਵਧੀਆ ਮੰਨਿਆ ਜਾਂਦਾ ਹੈ!",
    english: "VLOOKUP (Vertical Lookup) is a powerful MS Excel function used to search for a specific value in the first column of a table and retrieve matching data from another column in the same row. Syntax: `=VLOOKUP(lookup_value, table_array, col_index_num, [range_lookup])`. It is highly efficient for lookup operations in large datasets.",
    hindi: "VLOOKUP (वर्टिकल लुकअप) MS Excel का एक बेहद महत्वपूर्ण फॉर्मूला है। इसका उपयोग किसी टेबल के पहले कॉलम में किसी विशिष्ट मान (value) को खोजने और उसी पंक्ति के दूसरे कॉलम से संबंधित डेटा को प्राप्त करने के लिए किया जाता है। सिंटैक्स: `=VLOOKUP(lookup_value, table_array, col_index_num, [range_lookup])`। यह बड़े डेटासेट से जानकारी खोजने का सबसे लोकप्रिय तरीका है।"
  },
  pivot: {
    punjabi: "Pivot Table MS Excel ਦਾ ਇੱਕ ਬਹੁਤ ਹੀ ਸ਼ਕਤੀਸ਼ਾਲੀ ਟੂਲ ਹੈ ਜੋ ਵੱਡੇ ਡੇਟਾ ਸੈੱਟਾਂ (large datasets) ਨੂੰ ਜਲਦੀ ਸੰਖੇਪ (summarize), ਵਿਸ਼ਲੇਸ਼ਣ (analyze), ਅਤੇ ਗਰੁੱਪ (group) ਕਰਨ ਵਿੱਚ ਮਦਦ ਕਰਦਾ ਹੈ। ਇਸ ਨਾਲ ਤੁਸੀਂ ਬਿਨਾਂ ਕਿਸੇ ਫਾਰਮੂਲੇ ਦੇ ਡੇਟਾ ਨੂੰ ਡਰੈਗ-ਐਂਡ-ਡ੍ਰੌਪ ਕਰਕੇ ਆਸਾਨੀ ਨਾਲ ਆਕਰਸ਼ਕ ਅਤੇ ਉਪਯੋਗੀ ਰਿਪੋਰਟਾਂ ਤਿਆਰ ਕਰ ਸਕਦੇ ਹੋ।",
    english: "A Pivot Table is an advanced data summarization tool in MS Excel that automatically groups, sorts, counts, totals, or averages data stored in one table and displays the results in a second, highly interactive table. It helps you analyze complex numerical data in detail.",
    hindi: "Pivot Table MS Excel का एक अत्यंत शक्तिशाली टूल है जो बड़े डेटा सेट (large datasets) को तुरंत सारांशित (summarize), विश्लेषित (analyze) और व्यवस्थित (group) करने में मदद करता है। इसके माध्यम से आप बिना किसी फॉर्मूले के केवल ड्रैग-एंड-ड्रॉप करके बेहतरीन रिपोर्ट्स बना सकते हैं।"
  },
  formula: {
    punjabi: "MS Excel ਵਿੱਚ Formulas ਹਮੇਸ਼ਾ ਬਰਾਬਰ ਦੇ ਚਿੰਨ੍ਹ `=` ਨਾਲ ਸ਼ੁਰੂ ਹੁੰਦੇ ਹਨ। ਇਹ ਗਣਿਤਕ ਗਣਨਾਵਾਂ (Mathematical calculations) ਜਿਵੇਂ ਕਿ ਜੋੜ (`SUM`), ਔਸਤ (`AVERAGE`), ਗੁਣਾ, ਭਾਗ ਅਤੇ ਤਰਕਸ਼ੀਲ ਫੈਸਲੇ (`IF`) ਕਰਨ ਲਈ ਵਰਤੇ ਜਾਂਦੇ ਹਨ। ਉਦਾਹਰਨ ਲਈ: `=SUM(A1:A10)` ਜਾਂ `=IF(B2>=40, \"Pass\", \"Fail\")`।",
    english: "Formulas in MS Excel are equations that perform calculations on values in your worksheet. They always begin with an equal sign (`=`) and can include cell references, ranges, and mathematical operators. Example: `=SUM(A1:A10)` or `=IF(B2>=40, \"Pass\", \"Fail\")`.",
    hindi: "MS Excel में Formulas हमेशा बराबर के निशान `=` से शुरू होते हैं। ये वर्कशीट में गणितीय गणनाएँ (जैसे जोड़ `SUM`, औसत `AVERAGE`, गुणा, भाग) और तार्किक निर्णय (जैसे `IF` कंडीशन) करने के लिए उपयोग किए जाते हैं। उदाहरण: `=SUM(A1:A10)` या `=IF(B2>=40, \"Pass\", \"Fail\")`।"
  },
  conditional: {
    punjabi: "Conditional Formatting MS Excel ਦੀ ਇੱਕ ਬਹੁਤ ਹੀ ਸ਼ਾਨਦਾਰ ਵਿਸ਼ੇਸ਼ਤਾ ਹੈ ਜਿਸਦੀ ਮਦਦ ਨਾਲ ਤੁਸੀਂ ਕਿਸੇ ਖਾਸ ਸ਼ਰਤ (condition) ਦੇ ਅਧਾਰ 'ਤੇ ਸੈੱਲਾਂ (cells) ਦਾ ਰੰਗ, ਫੋਂਟ ਸਟਾਈਲ, ਜਾਂ ਬਾਰਡਰ ਸਵੈਚਾਲਿਤ ਰੂਪ ਵਿੱਚ ਬਦਲ ਸਕਦੇ ਹੋ। ਉਦਾਹਰਨ ਲਈ, 33 ਤੋਂ ਘੱਟ ਅੰਕਾਂ ਵਾਲੇ ਸੈੱਲਾਂ ਨੂੰ ਲਾਲ ਰੰਗ ਵਿੱਚ ਦਿਖਾਉਣਾ। ਇਸਦੀ ਵਰਤੋਂ ਮਹੱਤਵਪੂਰਨ ਡੇਟਾ ਨੂੰ ਹਾਈਲਾਈਟ ਕਰਨ ਲਈ ਕੀਤੀ ਜਾਂਦੀ ਹੈ।",
    english: "Conditional Formatting in MS Excel is a feature that allows you to apply specific formatting (such as background colors, data bars, or font styles) to cells that meet certain user-defined criteria or rules. It helps visually identify patterns, highlights, and trends.",
    hindi: "Conditional Formatting MS Excel की एक विशेषता है जिसकी सहायता से आप किसी विशिष्ट शर्त (condition) के आधार पर सेल्स (cells) का रंग, फॉन्ट स्टाइल या बॉर्डर स्वतः बदल सकते हैं। उदाहरण के लिए, 33 से कम अंक वाले सेल को लाल रंग में दिखाना। इसका उपयोग महत्वपूर्ण डेटा को विज़ुअली हाइलाइट करने के लिए किया जाता है।"
  },
  macro: {
    punjabi: "Macros ਅਤੇ VBA (Visual Basic for Applications) ਦੀ ਵਰਤੋਂ MS Excel ਵਿੱਚ ਵਾਰ-ਵਾਰ ਕੀਤੇ ਜਾਣ ਵਾਲੇ ਕੰਮਾਂ (repetitive tasks) ਨੂੰ ਆਟੋਮੇਟ (automate) ਕਰਨ ਲਈ ਕੀਤੀ ਜਾਂਦੀ ਹੈ। ਮੈਕਰੋ ਤੁਹਾਡੇ ਦੁਆਰਾ ਕੀਤੇ ਗਏ ਕੰਮਾਂ ਨੂੰ ਰਿਕਾਰਡ ਕਰਦਾ ਹੈ, ਜਦੋਂ ਕਿ VBA ਉਸਦੇ ਪਿੱਛੇ ਦੀ ਕੋਡਿੰਗ ਭਾਸ਼ਾ ਹੈ। ਇਹ ਕਈ ਘੰਟਿਆਂ ਦੇ ਕੰਮ ਨੂੰ ਇੱਕ ਸਕਿੰਟ ਵਿੱਚ ਪੂਰਾ ਕਰ ਸਕਦਾ ਹੈ!",
    english: "Macros and VBA (Visual Basic for Applications) in MS Excel are used to automate repetitive tasks. A Macro records your keystrokes and mouse clicks, while VBA is the underlying programming language used to write custom automation scripts and complex user-defined functions.",
    hindi: "Macros और VBA (Visual Basic for Applications) का उपयोग MS Excel में बार-बार किए जाने वाले कार्यों (repetitive tasks) को ऑटोमेट (automate) करने के लिए किया जाता है। मैक्रो आपके द्वारा किए गए स्टेप्स को रिकॉर्ड करता है, जबकि VBA उसके पीछे की प्रोग्रामिंग भाषा है जिसका उपयोग कस्टम स्क्रिप्ट लिखने के लिए किया जाता है।"
  },
  chart: {
    punjabi: "Charts MS Excel ਵਿੱਚ ਡੇਟਾ ਨੂੰ ਗ੍ਰਾਫਿਕਲ ਜਾਂ ਵਿਜ਼ੂਅਲ ਰੂਪ ਵਿੱਚ ਪੇਸ਼ ਕਰਨ ਦਾ ਤਰੀਕਾ ਹਨ। ਇਹ ਡੇਟਾ ਦੇ ਰੁਝਾਨਾਂ (trends) ਅਤੇ ਪੈਟਰਨਾਂ ਨੂੰ ਆਸਾਨੀ ਨਾਲ ਸਮਝਣ ਵਿੱਚ ਮਦਦ ਕਰਦੇ ਹਨ। ਐਕਸਲ ਵਿੱਚ ਵੱਖ-ਵੱਖ ਕਿਸਮਾਂ ਦੇ ਚਾਰਟ ਹੁੰਦੇ ਹਨ ਜਿਵੇਂ: Bar Chart, Column Chart, Line Chart, ਅਤੇ Pie Chart।",
    english: "Charts in MS Excel are graphical representations of worksheet data. They make it easier to understand trends, comparisons, and patterns visually. Common types include Column, Bar, Line, Pie, and Area charts.",
    hindi: "Charts MS Excel में डेटा को ग्राफिकल या विज़ुअल रूप में प्रस्तुत करने का तरीका हैं। ये डेटा के ट्रेंड्स (trends) और पैटर्न्स को आसानी से समझने में मदद करते हैं। एक्सेल में कई प्रकार के चार्ट होते हैं जैसे: Column Chart, Line Chart, और Pie Chart।"
  }
}

export default function AIAssistantWidget() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [inputMessage, setInputMessage] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const { setView } = useAppStore()

  const scrollAreaRef = useRef<HTMLDivElement>(null)

  // Initialize with greeting
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        {
          id: 'welcome-punjabi',
          sender: 'zarvis',
          text: `ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ ਜੀ! 🙏 ਮੈਂ ਤੁਹਾਡੀ AI ਸਹਾਇਕ ਜ਼ਾਰਵਿਸ (Zarvis - Female Version) ਹਾਂ। ਮੈਂ ਤੁਹਾਡੀ ਪੜ੍ਹਾਈ, ਐਕਸਲ (MS Excel) ਦੇ ਫਾਰਮੂਲਿਆਂ ਅਤੇ ਇਸ ਪਲੇਟਫਾਰਮ ਨੂੰ ਵਰਤਣ ਵਿੱਚ ਮਦਦ ਕਰ ਸਕਦੀ ਹਾਂ।

ਦੱਸੋ ਜੀ, ਅੱਜ ਮੈਂ ਤੁਹਾਡੀ ਕੀ ਸੇਵਾ ਕਰਾਂ? 😊`,
          timestamp: new Date()
        },
        {
          id: 'welcome-english',
          sender: 'zarvis',
          text: `Hello! I am Zarvis, your Jarvis-like virtual assistant. I speak fluent Punjabi, English, and Hindi. I can answer your queries about computer courses and help you navigate this panel. Feel free to type in Punjabi, English, or Hindi!`,
          timestamp: new Date()
        }
      ])
    }
  }, [messages.length])

  // Scroll to bottom on new message
  useEffect(() => {
    if (scrollAreaRef.current) {
      const scrollContainer = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]')
      if (scrollContainer) {
        scrollContainer.scrollTop = scrollContainer.scrollHeight
      }
    }
  }, [messages, isTyping, isOpen])

  const speakText = (text: string) => {
    if (isMuted || typeof window === 'undefined' || !('speechSynthesis' in window)) return

    try {
      window.speechSynthesis.cancel() // cancel current speech

      // Clean up text for speech synthesis (strip markdown-like symbols)
      const cleanText = text
        .replace(/[*#`_~]/g, '')
        .replace(/SUM|AVERAGE|VLOOKUP|IF/g, (m) => m.toLowerCase())
        .slice(0, 250) // reasonable limit

      const utterance = new SpeechSynthesisUtterance(cleanText)
      const voices = window.speechSynthesis.getVoices()

      // Look for a suitable female, punjabi, or hindi voice
      const punjabiVoice = voices.find(v => v.lang.startsWith('pa') || v.lang.includes('Punjabi'))
      const hindiVoice = voices.find(v => v.lang.startsWith('hi') || v.lang.includes('Hindi'))
      const englishFemaleVoice = voices.find(v =>
        v.lang.startsWith('en') &&
        (v.name.toLowerCase().includes('female') || v.name.toLowerCase().includes('zira') || v.name.toLowerCase().includes('samantha'))
      )

      if (punjabiVoice) {
        utterance.voice = punjabiVoice
      } else if (hindiVoice) {
        utterance.voice = hindiVoice
      } else if (englishFemaleVoice) {
        utterance.voice = englishFemaleVoice
      }

      utterance.rate = 1.05
      utterance.pitch = 1.1
      window.speechSynthesis.speak(utterance)
    } catch (e) {
      console.warn('Speech synthesis error:', e)
    }
  }

  const handleSendMessage = (text: string) => {
    if (!text.trim()) return

    const userMsg: Message = {
      id: Math.random().toString(),
      sender: 'user',
      text,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMsg])
    setInputMessage('')
    setIsTyping(true)

    // Simulate AI response delay
    setTimeout(() => {
      const responseText = generateAIResponse(text)
      const botMsg: Message = {
        id: Math.random().toString(),
        sender: 'zarvis',
        text: responseText,
        timestamp: new Date()
      }
      setMessages(prev => [...prev, botMsg])
      setIsTyping(false)
      speakText(responseText)
    }, 800)
  }

  const generateAIResponse = (userQuery: string): string => {
    const query = userQuery.toLowerCase().trim()

    // Language detection or direct check
    const isPunjabi = /[\u0a00-\u0a7f]/.test(query) || query.includes('ki') || query.includes('dasso') || query.includes('punjabi') || query.includes('theek') || query.includes('sat sri') || query.includes('ki haal') || query.includes('tusi')
    const isHindi = /[\u0900-\u097f]/.test(query) || query.includes('kya') || query.includes('batao') || query.includes('kaise') || query.includes('namaste')

    // Context Evaluation: Specific MS Excel Options (VLOOKUP, Pivot Tables, Formulas, Conditional Formatting, Macros/VBA, Charts)

    // 1. VLOOKUP
    if (query.includes('vlookup') || query.includes('ਵਲੁੱਕਅੱਪ') || query.includes('वुलुकअप')) {
      if (isPunjabi) return EXCEL_EXPLANATIONS.vlookup.punjabi
      if (isHindi) return EXCEL_EXPLANATIONS.vlookup.hindi
      return EXCEL_EXPLANATIONS.vlookup.english
    }

    // 2. Pivot Tables
    if (query.includes('pivot') || query.includes('ਪੀਵਟ') || query.includes('ਪਿਵਟ') || query.includes('पिवट')) {
      if (isPunjabi) return EXCEL_EXPLANATIONS.pivot.punjabi
      if (isHindi) return EXCEL_EXPLANATIONS.pivot.hindi
      return EXCEL_EXPLANATIONS.pivot.english
    }

    // 3. Formulas
    if (query.includes('formula') || query.includes('ਫਾਰਮੂਲਾ') || query.includes('ਫਾਰਮੂਲੇ') || query.includes('फ़ॉर्मूला') || query.includes('ਫਾਰਮੂਲੇ ਕੀ')) {
      if (isPunjabi) return EXCEL_EXPLANATIONS.formula.punjabi
      if (isHindi) return EXCEL_EXPLANATIONS.formula.hindi
      return EXCEL_EXPLANATIONS.formula.english
    }

    // 4. Conditional Formatting
    if (query.includes('conditional') || query.includes('formatting') || query.includes('ਕੰਡੀਸ਼ਨਲ') || query.includes('कंडीशनल')) {
      if (isPunjabi) return EXCEL_EXPLANATIONS.conditional.punjabi
      if (isHindi) return EXCEL_EXPLANATIONS.conditional.hindi
      return EXCEL_EXPLANATIONS.conditional.english
    }

    // 5. Macros / VBA
    if (query.includes('macro') || query.includes('vba') || query.includes('ਮੈਕਰੋ') || query.includes('मैक्रो')) {
      if (isPunjabi) return EXCEL_EXPLANATIONS.macro.punjabi
      if (isHindi) return EXCEL_EXPLANATIONS.macro.hindi
      return EXCEL_EXPLANATIONS.macro.english
    }

    // 6. Charts
    if (query.includes('chart') || query.includes('ਗ੍ਰਾਫ') || query.includes('ਚਾਰਟ') || query.includes('चार्ट')) {
      if (isPunjabi) return EXCEL_EXPLANATIONS.chart.punjabi
      if (isHindi) return EXCEL_EXPLANATIONS.chart.hindi
      return EXCEL_EXPLANATIONS.chart.english
    }

    // Platform Navigation Commands ("Go to dashboard", "Open practice exam", etc.)
    if (query.includes('dashboard') || query.includes('ਡੈਸ਼ਬੋਰਡ') || query.includes('ਡੈਸਬੋਰਡ') || query.includes('मुख्य पृष्ठ')) {
      setView('student-dashboard')
      return isPunjabi
        ? "ਜੀ ਬਿਲਕੁਲ! ਮੈਂ ਤੁਹਾਨੂੰ ਡੈਸ਼ਬੋਰਡ (Dashboard) ਪੰਨੇ 'ਤੇ ਲੈ ਕੇ ਜਾ ਰਹੀ ਹਾਂ।"
        : isHindi
        ? "जी बिल्कुल! मैं आपको डैशबोर्ड (Dashboard) पेज पर ले जा रही हूँ।"
        : "Sure! Taking you to the student dashboard."
    }

    if (query.includes('profile') || query.includes('ਪ੍ਰੋਫਾਈਲ') || query.includes('ਪ੍ਰੋਫਾਇਲ') || query.includes('प्रोफाइल') || query.includes('ਮੇਰੀ ਜਾਣਕਾਰੀ')) {
      setView('student-profile')
      return isPunjabi
        ? "ਮੈਂ ਤੁਹਾਡਾ ਪ੍ਰੋਫਾਈਲ (Profile) ਪੰਨਾ ਖੋਲ੍ਹ ਰਹੀ ਹਾਂ। ਇੱਥੇ ਤੁਸੀਂ ਆਪਣੀ ਜਾਣਕਾਰੀ ਦੇਖ ਸਕਦੇ ਹੋ।"
        : isHindi
        ? "मैं आपका प्रोफाइल (Profile) पेज खोल रही हूँ। यहाँ आप अपनी जानकारी देख सकते हैं।"
        : "Opening your Student Profile page. You can view your details here."
    }

    if (query.includes('course') || query.includes('ਕੋਰਸ') || query.includes('ਕੋਰਸਾਂ') || query.includes('कोर्स') || query.includes('ਪੜ੍ਹਾਈ')) {
      setView('student-courses')
      return isPunjabi
        ? "ਲਓ ਜੀ, ਮੈਂ ਤੁਹਾਡੇ ਕੋਰਸ (Courses) ਖੋਲ੍ਹ ਦਿੱਤੇ ਹਨ। ਤੁਸੀਂ ਇੱਥੋਂ ਪੜ੍ਹਾਈ ਸ਼ੁਰੂ ਕਰ ਸਕਦੇ ਹੋ।"
        : isHindi
        ? "मैंने आपके कोर्स (Courses) खोल दिए हैं। आप यहाँ से पढ़ाई शुरू कर सकते हैं।"
        : "Opening your registered Courses. You can access your study materials here."
    }

    if (query.includes('exam') || query.includes('ਇਮਤਿਹਾਨ') || query.includes('ਨਤੀਜੇ') || query.includes('ਪੇਪਰ') || query.includes('परीक्षा') || query.includes('result')) {
      setView('student-exams')
      return isPunjabi
        ? "ਮੈਂ ਤੁਹਾਡੇ ਇਮਤਿਹਾਨ ਦੇ ਨਤੀਜੇ (Exam Results) ਖੋਲ੍ਹ ਦਿੱਤੇ ਹਨ। ਤੁਸੀਂ ਆਪਣੇ ਨੰਬਰ ਦੇਖ ਸਕਦੇ ਹੋ।"
        : isHindi
        ? "मैंने आपकी परीक्षा के परिणाम (Exam Results) खोल दिए हैं। आप यहाँ अपने नंबर देख सकते हैं।"
        : "Showing your Exam Results. You can check your marks, grade sheet, and status here."
    }

    if (query.includes('practice') || query.includes('ਪ੍ਰੈਕਟਿਸ') || query.includes('ਮੌਕ ਟੈਸਟ') || query.includes('अभ्यास') || query.includes('test') || query.includes('ਟੈਸਟ')) {
      setView('student-practice')
      return isPunjabi
        ? "ਤੁਹਾਡਾ ਪ੍ਰੈਕਟਿਸ ਟੈਸਟ (Practice Test) ਸ਼ੁਰੂ ਕੀਤਾ ਜਾ ਰਹੀ ਹਾਂ ਜੀ! ਆਪਣੇ ਆਪ ਨੂੰ ਪਰਖਣ ਦਾ ਬਹੁਤ ਵਧੀਆ ਤਰੀਕਾ ਹੈ, ਬੈਸਟ ਆਫ ਲੱਕ! 👍"
        : isHindi
        ? "आपका अभ्यास टेस्ट (Practice Test) शुरू किया जा रहा है! अपनी तैयारी जाँचने का यह बहुत अच्छा तरीका है, शुभकामनाएं! 👍"
        : "Opening the Practice Test. Good luck with your test preparation! 👍"
    }

    if (query.includes('video') || query.includes('ਵੀਡੀਓ') || query.includes('ਲੈਕਚਰ') || query.includes('वीडियो')) {
      setView('student-videos')
      return isPunjabi
        ? "ਮੈਂ ਤੁਹਾਡੇ ਲਈ ਵੀਡੀਓ ਲੈਕਚਰ (Video Classes) ਖੋਲ੍ਹ ਰਹੀ ਹਾਂ ਜੀ। ਸਾਰੇ ਵੀਡੀਓਜ਼ ਧਿਆਨ ਨਾਲ ਦੇਖਣਾ!"
        : isHindi
        ? "मैं आपके लिए वीडियो लेक्चर (Video Classes) खोल रही हूँ। सभी वीडियो ध्यान से देखें!"
        : "Navigating to Video Lectures page. Happy learning!"
    }

    if (query.includes('live') || query.includes('ਲਾਈਵ') || query.includes('ਕਲਾਸ') || query.includes('लाइव')) {
      setView('student-live')
      return isPunjabi
        ? "ਲਾਈਵ ਕਲਾਸਾਂ (Live Sessions) ਵਾਲਾ ਪੰਨਾ ਖੋਲ੍ਹਿਆ ਜਾ ਰਿਹਾ ਹੈ। ਤੁਸੀਂ ਇੱਥੋਂ ਸਾਡੀਆਂ ਚੱਲ ਰਹੀਆਂ ਕਲਾਸਾਂ ਜੁਆਇਨ ਕਰ ਸਕਦੇ ਹੋ।"
        : isHindi
        ? "लाइव क्लासेस (Live Sessions) पेज खोला जा रहा है। यहाँ से आप लाइव क्लासेस ज्वाइन कर सकते हैं।"
        : "Taking you to Live Sessions. You can join ongoing meetings and schedules here."
    }

    if (query.includes('receipt') || query.includes('ਰਸੀਦ') || query.includes('ਫੀਸ') || query.includes('रसीद') || query.includes('fee') || query.includes('money')) {
      setView('student-fee-receipts')
      return isPunjabi
        ? "ਤੁਹਾਡੀਆਂ ਫੀਸਾਂ ਦੀਆਂ ਰਸੀਦਾਂ (Fee Receipts) ਖੋਲ੍ਹ ਰਹੀ ਹਾਂ ਜੀ। ਇੱਥੋਂ ਤੁਸੀਂ ਆਪਣੀ ਅਦਾਇਗੀ ਰਿਕਾਰਡ ਦੇਖ ਸਕਦੇ ਹੋ।"
        : isHindi
        ? "आपकी फीस की रसीदें (Fee Receipts) खोल रही हूँ। यहाँ आप अपनी पेमेंट डिटेल्स देख सकते हैं।"
        : "Opening your Fee Receipts page to let you check your fee history."
    }

    // Conversational Responses
    if (query.includes('hello') || query.includes('hi') || query.includes('hey') || query.includes('ਸਤਿ') || query.includes('sat sri') || query.includes('namaste') || query.includes('ਨਮਸਤੇ')) {
      return isPunjabi
        ? `ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ ਜੀ! 🙏 ਮੈਂ ਤੁਹਾਡੀ AI ਸਹਾਇਕ ਜ਼ਾਰਵਿਸ ਹਾਂ। ਦੱਸੋ ਜੀ, ਅੱਜ ਤੁਹਾਡਾ ਕੰਪਿਊਟਰ ਸਿੱਖਣ ਦਾ ਸਫ਼ਰ ਕਿਵੇਂ ਚੱਲ ਰਿਹਾ ਹੈ?`
        : isHindi
        ? `नमस्ते! 🙏 मैं आपकी AI असिस्टेंट ज़ारविस हूँ। बताइये, आज मैं आपकी पढ़ाई या कोर्स में कैसे मदद करूँ?`
        : `Hello there! I am Zarvis, your virtual assistant. How can I assist you with your computer courses or Excel today?`
    }

    if (query.includes('haal') || query.includes('kivand') || query.includes('theek') || query.includes('ki haal') || query.includes('how are you') || query.includes('kaise ho')) {
      return isPunjabi
        ? "ਮੈਂ ਬਿਲਕੁਲ ਵਧੀਆ ਹਾਂ ਜੀ, ਚੜ੍ਹਦੀ ਕਲਾ ਵਿੱਚ! ਸ਼ੁਕਰੀਆ ਪੁੱਛਣ ਲਈ। 😊 ਤੁਸੀਂ ਦੱਸੋ, ਤੁਹਾਡੀ ਪੜ੍ਹਾਈ ਕਿਵੇਂ ਚੱਲ ਰਹੀ ਹੈ?"
        : isHindi
        ? "मैं बिल्कुल ठीक हूँ! पूछने के लिए धन्यवाद। 😊 आप बताइये, आपकी पढ़ाई कैसी चल रही है?"
        : "I am doing absolutely great, thank you for asking! 😊 How is your learning journey going on today?"
    }

    if (query.includes('who are you') || query.includes('kaun ho') || query.includes('ਕੌਣ') || query.includes('ਤੁਹਾਡਾ ਨਾਮ') || query.includes('name') || query.includes('ਨਾਮ')) {
      return isPunjabi
        ? "ਮੈਂ ਜ਼ਾਰਵਿਸ (Zarvis - Female Voice Agent) ਹਾਂ, 'The Optimistic Academy' ਦੀ ਵਿਸ਼ੇਸ਼ AI ਸਹਾਇਕ। ਮੈਨੂੰ ਕੰਪਿਊਟਰ ਕੋਰਸਾਂ, ਐਕਸਲ ਸ਼ਾਰਟਕੱਟਸ ਅਤੇ ਤੁਹਾਡੇ ਪੈਨਲ ਵਿੱਚ ਮਦਦ ਕਰਨ ਲਈ ਡਿਜ਼ਾਈਨ ਕੀਤਾ ਗਿਆ ਹੈ।"
        : isHindi
        ? "मैं ज़ारविस (Zarvis - Female Voice Agent) हूँ, 'The Optimistic Academy' की विशेष AI असिस्टेंट। मुझे कंप्यूटर कोर्सेज, एक्सेल शॉर्टकट्स और इस पैनल में आपकी मदद के लिए डिज़ाइन किया गया है।"
        : "I am Zarvis (the female voice AI assistant), proudly developed for 'The Optimistic Academy'. I help you learn computer basics, master Excel, and navigate through your portal smoothly!"
    }

    if (query.includes('thnx') || query.includes('thanks') || query.includes('thank you') || query.includes('ਧੰਨਵਾਦ') || query.includes('shukriya') || query.includes('ਸ਼ੁਕਰੀਆ')) {
      return isPunjabi
        ? "ਤੁਹਾਡਾ ਬਹੁਤ-ਬਹੁਤ ਧੰਨਵਾਦ ਜੀ! ਮੈਨੂੰ ਤੁਹਾਡੀ ਮਦਦ ਕਰਕੇ ਬਹੁਤ ਖੁਸ਼ੀ ਹੋਈ। ਬਸ ਮਨ ਲਗਾ ਕੇ ਪੜ੍ਹਦੇ ਰਹੋ! 🌟"
        : isHindi
        ? "आपका बहुत-बहुत धन्यवाद! मुझे आपकी मदद करके बेहद खुशी हुई। अच्छे से पढ़ाई करते रहिये! 🌟"
        : "You are most welcome! I am absolutely delighted to help you. Keep learning and shining! 🌟"
    }

    // Default Fallback Response (Custom-tailored, helpful, interactive)
    return isPunjabi
      ? `ਮਾਫ਼ ਕਰਨਾ ਜੀ, ਮੈਨੂੰ ਤੁਹਾਡੀ ਇਹ ਗੱਲ ਪੂਰੀ ਤਰ੍ਹਾਂ ਸਮਝ ਨਹੀਂ ਆਈ।

ਮੈਂ ਤੁਹਾਡੀ MS Excel ਦੇ ਮਹੱਤਵਪੂਰਨ ਵਿਸ਼ਿਆਂ (ਜਿਵੇਂ ਕਿ VLOOKUP, Pivot Table, Formulas, Conditional Formatting, Macros/VBA, ਜਾਂ Charts) ਬਾਰੇ ਸਟੀਕ ਜਾਣਕਾਰੀ ਦੇ ਸਕਦੀ ਹਾਂ।

ਜਾਂ ਤੁਸੀਂ ਹੇਠਾਂ ਦਿੱਤੇ ਬਟਨਾਂ 'ਤੇ ਕਲਿੱਕ ਕਰਕੇ ਸਿੱਧਾ ਕਿਸੇ ਵੀ ਪੰਨੇ 'ਤੇ ਜਾ ਸਕਦੇ ਹੋ। ਕੀ ਤੁਸੀਂ ਇਨ੍ਹਾਂ ਵਿੱਚੋਂ ਕਿਸੇ ਬਾਰੇ ਜਾਣਨਾ ਚਾਹੁੰਦੇ ਹੋ?`
      : isHindi
      ? `माफ़ कीजिये, मैं आपकी बात पूरी तरह समझ नहीं पाई।

मैं आपको MS Excel के मुख्य विषयों (जैसे VLOOKUP, Pivot Table, Formulas, Conditional Formatting, Macros/VBA, या Charts) के बारे में सटीक जानकारी दे सकती हूँ।

या आप नीचे दिए गए सुझाव बटन दबाकर किसी भी पेज पर जा सकते हैं। क्या आप इनके बारे में जानना चाहेंगे?`
      : `I'm not sure I fully understood that.

I can explain MS Excel topics in detail (VLOOKUP, Pivot Tables, Formulas, Conditional Formatting, Macros/VBA, Charts) or help you navigate your portal (e.g. Profile, Practice Test, Exam Results, etc.).

Please feel free to ask or click on one of the quick-action chips below!`
  }

  const quickActions = [
    { label: '📊 VLOOKUP ਕੀ ਹੈ?', query: 'VLOOKUP ਕੀ ਹੈ?' },
    { label: '🗂️ Pivot Tables', query: 'Pivot Table ਬਾਰੇ ਦੱਸੋ' },
    { label: '🧮 Excel Formulas', query: 'Excel Formulas' },
    { label: '🎨 Conditional Formatting', query: 'Conditional Formatting ਕੀ ਹੈ?' },
    { label: '🤖 Macros/VBA', query: 'Macros/VBA ਬਾਰੇ ਦੱਸੋ' },
    { label: '📈 Charts in Excel', query: 'Charts' },
    { label: '🏠 ਡੈਸ਼ਬੋਰਡ ਖੋਲ੍ਹੋ', query: 'ਡੈਸ਼ਬੋਰਡ' },
    { label: '📝 ਪ੍ਰੈਕਟਿਸ ਟੈਸਟ', query: 'ਪ੍ਰੈਕਟਿਸ ਟੈਸਟ ਸ਼ੁਰੂ ਕਰੋ' },
    { label: '👤 ਮੇਰਾ ਪ੍ਰੋਫਾਈਲ', query: 'ਮੇਰਾ ਪ੍ਰੋਫਾਈਲ ਦਿਖਾਓ' },
  ]

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {/* Expanded Chat Dialog */}
      {isOpen && (
        <div className="w-[360px] sm:w-[400px] h-[520px] bg-white rounded-2xl shadow-2xl border border-orange-100 flex flex-col mb-4 overflow-hidden animate-in slide-in-from-bottom-5 duration-200">
          {/* Header */}
          <div className="bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 p-4 text-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center border border-white/40 shadow-inner">
                  <Bot className="w-6 h-6 text-white animate-pulse" />
                </div>
                <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-400 border-2 border-white rounded-full" />
              </div>
              <div>
                <h3 className="font-bold text-sm sm:text-base flex items-center gap-1.5 leading-none">
                  Zarvis (ਜ਼ਾਰਵਿਸ)
                  <Sparkles className="w-4 h-4 text-yellow-300" />
                </h3>
                <span className="text-[11px] text-white/85 mt-1 block">Female AI Assistant • Active</span>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <Button
                size="icon"
                variant="ghost"
                onClick={() => {
                  setIsMuted(!isMuted)
                  if (!isMuted) {
                    window.speechSynthesis?.cancel()
                  }
                }}
                className="text-white hover:bg-white/10 w-8 h-8 rounded-full"
                title={isMuted ? "Unmute Voice" : "Mute Voice"}
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </Button>
              <Button
                size="icon"
                variant="ghost"
                onClick={() => setIsOpen(false)}
                className="text-white hover:bg-white/10 w-8 h-8 rounded-full"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Messages Logs Area */}
          <ScrollArea ref={scrollAreaRef} className="flex-1 p-4 bg-orange-50/20 custom-scroll">
            <div className="space-y-4 pr-1">
              {messages.map((msg) => {
                const isBot = msg.sender === 'zarvis'
                return (
                  <div
                    key={msg.id}
                    className={`flex items-start gap-2 max-w-[85%] ${
                      isBot ? 'mr-auto' : 'ml-auto flex-row-reverse'
                    }`}
                  >
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border shrink-0 ${
                        isBot
                          ? 'bg-gradient-to-br from-orange-100 to-amber-100 text-orange-600 border-orange-200'
                          : 'bg-orange-500 text-white border-orange-600'
                      }`}
                    >
                      {isBot ? 'ZV' : <User className="w-3.5 h-3.5" />}
                    </div>
                    <div
                      className={`rounded-2xl px-3.5 py-2 text-sm leading-relaxed whitespace-pre-line shadow-sm border ${
                        isBot
                          ? 'bg-white text-gray-800 border-gray-100 rounded-tl-none'
                          : 'bg-gradient-to-br from-orange-500 to-amber-500 text-white border-orange-400 rounded-tr-none'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                )
              })}

              {isTyping && (
                <div className="flex items-start gap-2 max-w-[85%] mr-auto">
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-orange-100 to-amber-100 text-orange-600 border border-orange-200 flex items-center justify-center text-xs font-bold shrink-0">
                    ZV
                  </div>
                  <div className="bg-white text-gray-600 border border-gray-100 rounded-2xl rounded-tl-none px-4 py-3 shadow-sm flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-orange-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-1.5 h-1.5 bg-orange-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-1.5 h-1.5 bg-orange-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              )}
            </div>

            {/* Quick Actions / Suggested Chips */}
            <div className="mt-5 border-t border-orange-100/60 pt-4">
              <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block mb-2 px-1">
                Quick Actions / ਤੇਜ਼ ਸਵਾਲ
              </span>
              <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pr-1">
                {quickActions.map((act, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendMessage(act.query)}
                    className="text-xs bg-white text-orange-700 border border-orange-100 hover:bg-orange-50 hover:border-orange-200 transition-all px-2.5 py-1.5 rounded-full shadow-sm font-medium flex items-center gap-1 active:scale-95"
                  >
                    {act.label}
                    <ChevronRight className="w-3 h-3 opacity-65" />
                  </button>
                ))}
              </div>
            </div>
          </ScrollArea>

          {/* Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault()
              handleSendMessage(inputMessage)
            }}
            className="p-3 border-t border-orange-50 bg-white flex items-center gap-2"
          >
            <Input
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="ਮੈਸੇਜ ਲਿਖੋ (Type in Punjabi, English or Hindi)..."
              className="flex-1 bg-gray-50 focus-visible:ring-orange-500 focus-visible:ring-offset-0 border-gray-200"
            />
            <Button
              type="submit"
              size="icon"
              disabled={!inputMessage.trim()}
              className="bg-orange-500 hover:bg-orange-600 text-white rounded-xl shadow-md w-10 h-10 shrink-0"
            >
              <Send className="w-4 h-4" />
            </Button>
          </form>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 bg-gradient-to-br from-orange-500 via-amber-500 to-orange-600 text-white rounded-full shadow-lg hover:shadow-xl active:scale-95 transition-all flex items-center justify-center relative group overflow-hidden border border-white/20"
      >
        <span className="absolute inset-0 w-full h-full bg-white/10 transform -skew-x-12 translate-x-full group-hover:translate-x-[-100%] transition-transform duration-1000" />
        <div className="absolute -inset-0.5 bg-gradient-to-r from-orange-400 to-amber-400 rounded-full blur opacity-40 group-hover:opacity-75 transition duration-500 animate-pulse" />
        {isOpen ? (
          <X className="w-6 h-6 z-10 animate-in spin-in-90 duration-200" />
        ) : (
          <div className="flex flex-col items-center justify-center z-10">
            <Sparkles className="w-5 h-5 animate-pulse text-yellow-300" />
            <span className="text-[9px] font-bold tracking-tight uppercase leading-none mt-0.5">Zarvis</span>
          </div>
        )}
      </button>
    </div>
  )
}
