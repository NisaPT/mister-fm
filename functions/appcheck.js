// App Check: as funções só aceitam chamadas vindas da app/site verdadeiros. Fica DESLIGADO até criares a chave e o registo na consola
// (ver play-store/09-app-check.md) e pores ENFORCAR_APPCHECK=1 em functions/.env antes de publicar as funções.
exports.ENF = process.env.ENFORCAR_APPCHECK === '1';
