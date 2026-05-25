export const LANGUAGES = [
  { id: 71, name: 'Python', icon: '🐍', color: '#3572A5', ext: '.py', monacoId: 'python' },
  { id: 63, name: 'JavaScript', icon: '⚡', color: '#F7DF1E', ext: '.js', monacoId: 'javascript' },
  { id: 62, name: 'Java', icon: '☕', color: '#B07219', ext: '.java', monacoId: 'java' },
  { id: 54, name: 'C++', icon: '⚙️', color: '#00ADD8', ext: '.cpp', monacoId: 'cpp' },
  { id: 74, name: 'TypeScript', icon: '🔷', color: '#2B7489', ext: '.ts', monacoId: 'typescript' },
  { id: 60, name: 'Go', icon: '🐹', color: '#00ACD7', ext: '.go', monacoId: 'go' },
]

export const SUPPORTED_LANGUAGE_IDS = LANGUAGES.map((lang) => lang.monacoId)

const LANGUAGE_ALIASES = {
  nodejs: 'javascript',
  node: 'javascript',
  js: 'javascript',
  'c++': 'cpp',
  cplusplus: 'cpp',
  py: 'python',
  golang: 'go',
  ts: 'typescript',
}

export const normalizeLanguageId = (language) => {
  if (!language) return 'javascript'
  const normalized = String(language).trim().toLowerCase()
  const id = LANGUAGE_ALIASES[normalized] || normalized
  return SUPPORTED_LANGUAGE_IDS.includes(id) ? id : 'javascript'
}

export const getLanguageById = (id) => LANGUAGES.find(lang => lang.id === id)
export const getLanguageByName = (name) => LANGUAGES.find(lang => lang.name.toLowerCase() === name?.toLowerCase())
export const getLanguageByMonacoId = (monacoId) =>
  LANGUAGES.find(lang => lang.monacoId === normalizeLanguageId(monacoId))

export const DEFAULT_CODE = {
  python: `# Welcome to CodeSync!
# Start coding together in real-time

def main():
    print("Hello, CodeSync!")
    print("Welcome to real-time collaboration!")

if __name__ == "__main__":
    main()
`,
  javascript: `// Welcome to CodeSync!
// Start coding together in real-time

function main() {
  console.log("Hello, CodeSync!");
  console.log("Welcome to real-time collaboration!");
}

main();
`,
  java: `// Welcome to CodeSync!
// Start coding together in real-time

public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, CodeSync!");
        System.out.println("Welcome to real-time collaboration!");
    }
}
`,
  cpp: `// Welcome to CodeSync!
// Start coding together in real-time

#include <iostream>
using namespace std;

int main() {
    cout << "Hello, CodeSync!" << endl;
    cout << "Welcome to real-time collaboration!" << endl;
    return 0;
}
`,
  typescript: `// Welcome to CodeSync!
// Start coding together in real-time

function main(): void {
  console.log("Hello, CodeSync!");
  console.log("Welcome to real-time collaboration!");
}

main();
`,
  go: `// Welcome to CodeSync!
// Start coding together in real-time

package main

import "fmt"

func main() {
    fmt.Println("Hello, CodeSync!")
    fmt.Println("Welcome to real-time collaboration!")
}
`
}

export const getDefaultCode = (language) => {
  const id = normalizeLanguageId(language)
  return DEFAULT_CODE[id] || DEFAULT_CODE.javascript
}

// Cursor colors for collaboration
export const CURSOR_COLORS = [
  '#00FF94', // Green
  '#00D4FF', // Cyan
  '#FF4466', // Red
  '#FFB800', // Yellow
  '#7C3AED', // Violet
  '#FF6B35', // Orange
  '#E91E63', // Pink
  '#00BCD4', // Teal
]

export const getCursorColor = (index) => CURSOR_COLORS[index % CURSOR_COLORS.length]

