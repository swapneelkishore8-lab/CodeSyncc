export const LANGUAGES = [
  { id: 71, name: 'Python', icon: '🐍', color: '#3572A5', ext: '.py', monacoId: 'python' },
  { id: 63, name: 'JavaScript', icon: '⚡', color: '#F7DF1E', ext: '.js', monacoId: 'javascript' },
  { id: 62, name: 'Java', icon: '☕', color: '#B07219', ext: '.java', monacoId: 'java' },
  { id: 54, name: 'C++', icon: '⚙️', color: '#00ADD8', ext: '.cpp', monacoId: 'cpp' },
  { id: 74, name: 'TypeScript', icon: '🔷', color: '#2B7489', ext: '.ts', monacoId: 'typescript' },
  { id: 60, name: 'Go', icon: '🐹', color: '#00ACD7', ext: '.go', monacoId: 'go' },
]

export const getLanguageById = (id) => LANGUAGES.find(lang => lang.id === id)
export const getLanguageByName = (name) => LANGUAGES.find(lang => lang.name.toLowerCase() === name.toLowerCase())

export const DEFAULT_CODE = {
  python: `# Welcome to CodeSync!
# Start coding together in real-time

def main():
    print("Hello, CodeSync!")
    name = input("Enter your name: ")
    print(f"Welcome, {name}!")

if __name__ == "__main__":
    main()
`,
  javascript: `// Welcome to CodeSync!
// Start coding together in real-time

function main() {
  console.log("Hello, CodeSync!");
  const name = prompt("Enter your name: ");
  console.log(\`Welcome, \${name}!\`);
}

main();
`,
  java: `// Welcome to CodeSync!
// Start coding together in real-time

import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, CodeSync!");
        Scanner scanner = new Scanner(System.in);
        System.out.print("Enter your name: ");
        String name = scanner.nextLine();
        System.out.println("Welcome, " + name + "!");
        scanner.close();
    }
}
`,
  cpp: `// Welcome to CodeSync!
// Start coding together in real-time

#include <iostream>
#include <string>
using namespace std;

int main() {
    cout << "Hello, CodeSync!" << endl;
    cout << "Enter your name: ";
    string name;
    getline(cin, name);
    cout << "Welcome, " << name << "!" << endl;
    return 0;
}
`,
  typescript: `// Welcome to CodeSync!
// Start coding together in real-time

function main(): void {
  console.log("Hello, CodeSync!");
  const name = prompt("Enter your name: ");
  console.log(\`Welcome, \${name}!\`);
}

main();
`,
  go: `// Welcome to CodeSync!
// Start coding together in real-time

package main

import "fmt"

func main() {
    fmt.Println("Hello, CodeSync!")
    var name string
    fmt.Print("Enter your name: ")
    fmt.Scanln(&name)
    fmt.Printf("Welcome, %s!\\n", name)
}
`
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

