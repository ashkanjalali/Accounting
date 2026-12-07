FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
ARG SERVICE
ARG PROJECT
WORKDIR /src
COPY Directory.Build.props .
COPY libs/contracts libs/contracts
COPY apps/${SERVICE}/${PROJECT}.csproj apps/${SERVICE}/
RUN dotnet restore apps/${SERVICE}/${PROJECT}.csproj
COPY apps/${SERVICE}/ apps/${SERVICE}/
RUN dotnet publish apps/${SERVICE}/${PROJECT}.csproj -c Release -o /out --no-restore
FROM mcr.microsoft.com/dotnet/aspnet:10.0
ARG PROJECT
ENV ASSEMBLY=${PROJECT}
WORKDIR /app
COPY --from=build /out .
USER $APP_UID
ENTRYPOINT ["sh","-c","exec dotnet \"$ASSEMBLY.dll\""]
