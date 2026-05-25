package com.codesync.util;

import java.util.Locale;
import java.util.Map;
import java.util.Set;

public final class LanguageDefaults {

    private static final Set<String> SUPPORTED = Set.of(
            "python", "javascript", "java", "cpp", "typescript", "go"
    );

    private static final Map<String, String> ALIASES = Map.of(
            "nodejs", "javascript",
            "node", "javascript",
            "js", "javascript",
            "c++", "cpp",
            "cplusplus", "cpp",
            "py", "python",
            "golang", "go",
            "ts", "typescript"
    );

    private static final Map<String, String> DEFAULT_CODE = Map.of(
            "python", """
                    # Welcome to CodeSync!
                    # Start coding together in real-time

                    def main():
                        print("Hello, CodeSync!")
                        print("Welcome to real-time collaboration!")

                    if __name__ == "__main__":
                        main()
                    """,
            "javascript", """
                    // Welcome to CodeSync!
                    // Start coding together in real-time

                    function main() {
                      console.log("Hello, CodeSync!");
                      console.log("Welcome to real-time collaboration!");
                    }

                    main();
                    """,
            "java", """
                    // Welcome to CodeSync!
                    // Start coding together in real-time

                    public class Main {
                        public static void main(String[] args) {
                            System.out.println("Hello, CodeSync!");
                            System.out.println("Welcome to real-time collaboration!");
                        }
                    }
                    """,
            "cpp", """
                    // Welcome to CodeSync!
                    // Start coding together in real-time

                    #include <iostream>
                    using namespace std;

                    int main() {
                        cout << "Hello, CodeSync!" << endl;
                        cout << "Welcome to real-time collaboration!" << endl;
                        return 0;
                    }
                    """,
            "typescript", """
                    // Welcome to CodeSync!
                    // Start coding together in real-time

                    function main(): void {
                      console.log("Hello, CodeSync!");
                      console.log("Welcome to real-time collaboration!");
                    }

                    main();
                    """,
            "go", """
                    // Welcome to CodeSync!
                    // Start coding together in real-time

                    package main

                    import "fmt"

                    func main() {
                        fmt.Println("Hello, CodeSync!")
                        fmt.Println("Welcome to real-time collaboration!")
                    }
                    """
    );

    private LanguageDefaults() {
    }

    public static String normalize(String language) {
        if (language == null || language.isBlank()) {
            return "javascript";
        }
        String normalized = language.trim().toLowerCase(Locale.ROOT);
        normalized = ALIASES.getOrDefault(normalized, normalized);
        return SUPPORTED.contains(normalized) ? normalized : "javascript";
    }

    public static String getDefaultCode(String language) {
        return DEFAULT_CODE.getOrDefault(normalize(language), DEFAULT_CODE.get("javascript"));
    }
}
