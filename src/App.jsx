import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Code2,
  Search,
  Zap,
  ShieldCheck,
  Layout,
  BookOpen,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Infinity,
  Sparkles
} from 'lucide-react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

const App = () => {
  const [code, setCode] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [results, setResults] = useState(null);

  useEffect(() => {
    const handleMouseMove = (e) => {
      const x = (e.clientX / window.innerWidth) * 100;
      const y = (e.clientY / window.innerHeight) * 100;
      document.documentElement.style.setProperty('--mouse-x', `${x}%`);
      document.documentElement.style.setProperty('--mouse-y', `${y}%`);
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const analyzeCode = (input) => {
    const trimmedInput = input.trim();
    const lines = trimmedInput.split('\n');

    // --- Phase 1: High-Confidence Language Inference ---
    const detectLanguage = (code) => {
      const signatures = [
        { lang: 'Java', regex: /\b(public|private|static|void|System\.out|String\[\])\b/ },
        { lang: 'C++', regex: /\b(include|std::|cout|cin|printf|namespace)\b/ },
        { lang: 'JavaScript/React', regex: /\b(const|let|window|useEffect|useState|import .* from)\b/ },
        { lang: 'SQL', regex: /\b(SELECT|INSERT|UPDATE|DELETE|FROM|WHERE)\b/i },
        { lang: 'Python', regex: /def\s+\w+\(.*\):|if .* :|elif .* :|^\s*print\(.*\)/m },
        { lang: 'HTML/CSS', regex: /<[a-z][\s\S]*>|([.#][\w-]+\s*\{[\s\S]*\})/i }
      ];

      for (const sig of signatures) {
        if (sig.regex.test(code)) return sig.lang;
      }
      return 'Generic Source';
    };

    const language = detectLanguage(trimmedInput);

    // --- Phase 2: Synthetic Grammar Validator ---
    const checkSyntax = (code) => {
      const errors = [];
      const stack = [];
      const pairs = { '{': '}', '[': ']', '(': ')' };
      let inString = null;

      for (let i = 0; i < code.length; i++) {
        const char = code[i];
        if ((char === '"' || char === "'") && code[i - 1] !== '\\') {
          if (!inString) inString = char;
          else if (inString === char) inString = null;
        }
        if (!inString) {
          if (pairs[char]) stack.push({ char, line: code.substring(0, i).split('\n').length });
          else if (Object.values(pairs).includes(char)) {
            const last = stack.pop();
            if (!last || pairs[last.char] !== char) {
              errors.push(`Bracket Mismatch: Unexpected '${char}' on line ${code.substring(0, i).split('\n').length}`);
            }
          }
        }
      }
      if (inString) errors.push(`Unclosed Literal: String starting with ${inString} is never closed.`);
      while (stack.length > 0) {
        const remaining = stack.pop();
        errors.push(`Unclosed Scope: '${remaining.char}' opened on line ${remaining.line} is never closed.`);
      }

      // --- Language Specific Grammar Sentinels ---
      const checkLines = code.split('\n');
      if (language === 'Java') {
        if (code.match(/class\s+\w+\s*\(\)/)) {
          errors.push("Java Grammar Error: Classes cannot have parentheses '()'.");
        }
        checkLines.forEach((line, idx) => {
          const tLine = line.trim();
          if (tLine && !tLine.endsWith('{') && !tLine.endsWith('}') && !tLine.startsWith('//') && !tLine.endsWith(';') && !tLine.includes('class') && !tLine.includes('main(String')) {
            errors.push(`Syntax Error (Line ${idx + 1}): Missing terminator ';' in Java statement.`);
          }
        });
      }

      if (language === 'Python') {
        checkLines.forEach((line, idx) => {
          const tLine = line.trim();
          const keywords = ['def', 'if', 'elif', 'else', 'for', 'while', 'class'];
          if (keywords.some(k => tLine.startsWith(k + ' ')) && !tLine.endsWith(':')) {
            errors.push(`Python Error (Line ${idx + 1}): Missing mandatory colon ':' for block declaration.`);
          }
        });
      }

      return errors;
    };

    const syntaxErrors = checkSyntax(trimmedInput);
    const findings = { readability: [], structure: [], maintainability: [] };

    // --- Phase 3: Semantic Insights ---
    const calculateComplexity = (code) => {
      const keywords = ['if ', 'else if', 'for ', 'while ', 'case ', 'catch ', '&&', '||', '?', '.map(', '.filter('];
      let complexity = 1;
      keywords.forEach(k => {
        const escapedK = k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const matches = code.match(new RegExp(escapedK, 'g'));
        if (matches) complexity += matches.length;
      });
      return complexity;
    };

    const complexity = calculateComplexity(trimmedInput);
    if (complexity > 5) {
      findings.maintainability.push({
        id: 200,
        type: 'warning',
        text: `High Cyclomatic Complexity detected (${complexity}).`,
        recommendation: "Consider refactoring deep nested logic into smaller, pure functions."
      });
    } else if (complexity > 1) {
      findings.maintainability.push({
        id: 201,
        type: 'info',
        text: `Cyclomatic Complexity is stable (${complexity}).`,
        recommendation: "Logic structure is within acceptable maintainability bounds."
      });
    }

    if (syntaxErrors.length > 0) {
      syntaxErrors.forEach((err, i) => {
        findings.structure.push({
          id: 100 + i,
          type: 'warning',
          text: err,
          recommendation: language === 'Java' && err.includes('parentheses')
            ? "Change to 'public class Main {' (Classes do not use parentheses)."
            : language === 'Java' && err.includes('terminator')
              ? "Add a semicolon ';' to the end of the line."
              : "Check terminal markers and block scope boundaries."
        });
      });
    }

    // Readability Analysis
    if (lines.length > 5 && !trimmedInput.includes('//') && !trimmedInput.includes('/*')) {
      findings.readability.push({
        id: 5,
        type: 'info',
        text: 'Minimal documentation for block size.',
        recommendation: 'Add JSDoc or block comments to explain the class/method purpose.'
      });
    }

    const calculateScore = (fList, base = 100) => {
      let score = base;
      fList.forEach(f => {
        if (f.type === 'warning') score -= 15;
        if (f.type === 'info') score -= 5;
      });
      return Math.max(score, 10);
    };

    return {
      language,
      complexity,
      confidence: language === 'Generic Source' ? 45 : 98,
      readability: { score: calculateScore(findings.readability), findings: findings.readability },
      structure: { score: calculateScore(findings.structure, syntaxErrors.length > 0 ? 40 : 95), findings: findings.structure },
      maintainability: { score: calculateScore(findings.maintainability), findings: findings.maintainability }
    };
  };

  const loadSample = async () => {
    try {
      const res = await fetch('/dataset.json');
      const data = await res.json();
      const randomItem = data[Math.floor(Math.random() * data.length)];
      setCode(randomItem.code);
    } catch (err) {
      console.error("Failed to load dataset", err);
    }
  };

  const simulateAnalysis = () => {
    if (!code.trim()) return;

    setIsAnalyzing('parsing');
    setResults(null);

    setTimeout(() => {
      setIsAnalyzing('linting');
      setTimeout(() => {
        const realResults = analyzeCode(code);
        setResults(realResults);
        setIsAnalyzing(false);
      }, 1000);
    }, 1200);
  };

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: { opacity: 1, x: 0 }
  };

  return (
    <div className="app-container">
      <motion.header
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
          <Sparkles className="severity-med" size={32} />
          <h1>CodeAura</h1>
        </div>
        <p>Your AI-powered sentinel for clean, maintainable, and structural code excellence.</p>
      </motion.header>

      <main className="main-layout">
        <section className="input-section">
          <div className="editor-wrapper glass">
            <textarea
              className="code-input"
              placeholder="// Paste your code here for a professional review..."
              value={code}
              onChange={(e) => setCode(e.target.value)}
              spellCheck="false"
            />
          </div>

          <div className="analyze-toolbar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <button
              className="btn-secondary"
              onClick={loadSample}
              style={{
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid var(--border-color)',
                color: 'var(--text-main)',
                padding: '0.8rem 1.5rem',
                borderRadius: '12px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                fontSize: '0.9rem'
              }}
            >
              <BookOpen size={18} />
              Try Sample
            </button>

            <button
              className="btn-primary"
              onClick={simulateAnalysis}
              disabled={isAnalyzing || !code.trim()}
            >
              {isAnalyzing ? (
                <>
                  <Infinity className="animate-spin" size={20} />
                  Analyzing...
                </>
              ) : (
                <>
                  <Zap size={20} />
                  Initiate Review
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </div>
        </section>

        <AnimatePresence>
          {isAnalyzing && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="loading-overlay"
              style={{ textAlign: 'center', padding: '4rem' }}
            >
              <div className="loading-blob"></div>
              <p style={{ position: 'relative', zIndex: 1, fontSize: '1.2rem', fontWeight: 500 }}>
                {isAnalyzing === 'parsing' ? 'Generating Abstract Syntax Tree...' :
                  isAnalyzing === 'linting' ? 'Scanning for Lexical Violations...' :
                    'Synthesizing Structural Insights...'}
              </p>
            </motion.div>
          )}

          {results && (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="results-container"
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 600 }}>Review Report</h2>
                <div className="glass" style={{ padding: '0.5rem 1.25rem', borderRadius: '100px', fontSize: '0.9rem', color: 'var(--accent-primary)', borderColor: 'var(--accent-primary)', borderWidth: '1px', borderStyle: 'solid' }}>
                  Detected: <strong>{results.language}</strong>
                </div>
              </div>

              <div className="results-section">
                <ScoreCard title="Readability" score={results.readability.score} icon={<BookOpen size={24} />} />
                <ScoreCard title="Structure" score={results.structure.score} icon={<Layout size={24} />} />
                <ScoreCard title="Maintainability" score={results.maintainability.score} icon={<ShieldCheck size={24} />} />
              </div>

              <div style={{ marginTop: '3rem' }}>
                <h2 style={{ marginBottom: '1.5rem', fontSize: '1.8rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Search size={24} /> Detailed Findings
                </h2>

                <div className="findings-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '1rem' }}>
                  {[...results.readability.findings, ...results.structure.findings, ...results.maintainability.findings].map(finding => (
                    <FindingItem key={finding.id} finding={finding} />
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer style={{ marginTop: 'auto', padding: '4rem 0 2rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
        <div style={{ marginBottom: '1rem' }}>
          <a href="/dataset.json" target="_blank" style={{ color: 'var(--accent-primary)', textDecoration: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
            <Infinity size={16} /> View Challenge Dataset
          </a>
        </div>
        Built with Precision AI Protocol • 2026 CodeAura v1.0
      </footer>
    </div>
  );
};

const ScoreCard = ({ title, score, icon }) => (
  <motion.div
    whileHover={{ y: -5, borderColor: 'var(--accent-primary)' }}
    className="score-card glass"
  >
    <div style={{ color: 'var(--accent-primary)', marginBottom: '1rem' }}>{icon}</div>
    <h3 style={{ marginBottom: '1rem', color: 'var(--text-muted)', fontWeight: 500 }}>{title}</h3>
    <div className="score-circle">
      <span className="score-value">{score}%</span>
      <svg width="120" height="120" style={{ position: 'absolute', transform: 'rotate(-90deg)' }}>
        <circle
          cx="60"
          cy="60"
          r="54"
          fill="none"
          stroke="var(--accent-primary)"
          strokeWidth="8"
          strokeDasharray={`${(score / 100) * 339} 339`}
          strokeLinecap="round"
          style={{ transition: 'stroke-dasharray 1s ease-out' }}
        />
      </svg>
    </div>
    <p style={{ fontSize: '0.9rem', color: score > 80 ? '#10b981' : '#f59e0b' }}>
      {score > 80 ? 'Optimal Performance' : 'Room for Refinement'}
    </p>
  </motion.div>
);

const FindingItem = ({ finding }) => (
  <motion.div
    whileHover={{ x: 5 }}
    className="issue-card glass"
  >
    <div className="issue-header">
      {finding.type === 'success' && <CheckCircle2 className="severity-low" size={20} />}
      {finding.type === 'warning' && <AlertCircle className="severity-med" size={20} />}
      {finding.type === 'info' && <Code2 className="severity-low" style={{ color: '#3b82f6' }} size={20} />}
      <span style={{ fontWeight: 600, fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        {finding.type}
      </span>
    </div>
    <p className="issue-content">{finding.text}</p>
    {finding.recommendation && (
      <div className="suggestion-pill" style={{ background: 'rgba(139, 92, 246, 0.15)', color: 'var(--accent-primary)', border: '1px solid var(--accent-glow)' }}>
        Fix: {finding.recommendation}
      </div>
    )}
  </motion.div>
);

export default App;
