FROM eclipse-temurin:17-jdk

WORKDIR /app

# Copy maven wrapper
COPY mvnw .
COPY .mvn .mvn
RUN chmod +x mvnw

# Copy pom and download deps for caching
COPY pom.xml .

# Cache maven dependencies
RUN ./mvnw dependency:go-offline -B

# Install compilers and interpreters for local code execution
RUN apt-get update && \
    apt-get install -y curl nodejs npm python3 g++ golang-go openjdk-17-jdk-headless && \
    npm install -g typescript ts-node && \
    rm -rf /var/lib/apt/lists/*

COPY src ./src

# Build
RUN ./mvnw clean package -DskipTests

# Expose port
EXPOSE 8080

CMD ["java", "-jar", "target/codesync-backend-1.0.0.jar"]
