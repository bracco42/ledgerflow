# Etapa 1: compilação
FROM eclipse-temurin:25-jdk AS build

WORKDIR /app

# Copia os arquivos de configuração do Maven
COPY .mvn .mvn
COPY mvnw pom.xml ./

RUN chmod +x mvnw

# Baixa as dependências
RUN ./mvnw -B dependency:go-offline

# Copia o código-fonte
COPY src ./src

# Compila a aplicação
RUN ./mvnw -B clean package -DskipTests

# Etapa 2: execução
FROM eclipse-temurin:25-jre

WORKDIR /app

COPY --from=build /app/target/*.jar app.jar

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]
