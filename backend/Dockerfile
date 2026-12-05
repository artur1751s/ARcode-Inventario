# ---- Etapa 1: compilar el proyecto con Maven ----
FROM maven:3.9-eclipse-temurin-26 AS build
WORKDIR /app
COPY pom.xml .
RUN mvn -q dependency:go-offline
COPY src ./src
RUN mvn -q package -DskipTests

# ---- Etapa 2: imagen liviana solo con el JAR ----
FROM eclipse-temurin:26-jre
WORKDIR /app
RUN useradd --system --no-create-home arcode
COPY --from=build /app/target/*.jar app.jar
USER arcode
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
