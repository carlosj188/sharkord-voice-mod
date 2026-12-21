<img src="assets/logo.png" alt="" width="96" align="right">

# Voice Moderation for Sharkord

**English** · [Português](#português)

Sharkord lets moderators kick someone from the server or drag them to another
voice channel, but not simply take them out of a call or mute them. This plugin
adds that, where you would look for it: **right-click a person in a voice
channel**, and under the host's own volume slider you get:

- **🔇 Mute (server)** / **🔈 Unmute (server)**: the person cannot unmute
  themselves until a moderator lifts it. Their audio is stopped on the server.
- **📵 Disconnect from call**: they leave the voice channel and stay on the
  server.

Lifting the server mute leaves the local microphone off. If it was on before
the mute in this call, the participant can turn it back on with a button in a
notification. The usual microphone controls work without the notification.

The same actions are also on the user card of the call screen (right-click), as
icons in the avatar popover, and as slash commands:

| English | Português | |
| --- | --- | --- |
| `/disconnect <user>` | `/desconectar <usuario>` | take them out of the call |
| `/mute <user>` | `/mutar <usuario>` | server mute |
| `/unmute <user>` | `/desmutar <usuario>` | lift the server mute |

A unique prefix of the name is enough. Replies are private (only you see them).
The interface follows the language picked in Sharkord: Portuguese for `pt-BR`,
English for everything else.

## Permissions

Moderators need **Use plugins** (`USE_PLUGINS`) and **Move members**
(`MOVE_MEMBERS`). Sharkord checks these permissions on every action and command.
Moderators cannot disconnect or server-mute themselves.

After upgrading to SDK v3, enable the plugin and check its **Permissions** tab.
Allow **Voice participant context menu**, **Voice user card** and **User popover**
for moderator roles. The sidebar now uses the native participant menu in place
of the old **Voice user row** component.

The optional **Background** component lets participants with **Use plugins**
see the local mic prompt. It grants no moderation rights. Sharkord checks
push-to-talk, voice permissions and the user's click before opening the mic.

## Compatibility

This version targets **Sharkord v0.0.35 (plugin SDK 3)**. The sidebar uses the
native menu alongside Sharkord's volume controls. Only the call screen card
still relies on the markup in [`src/client/dom.ts`](src/client/dom.ts).

## Install

From the marketplace in **Server settings → Plugins**, or by hand: download
`voice-mod-<version>.tar.gz` from the
[releases](https://github.com/carlosj188/sharkord-voice-mod/releases), extract
it into the server's `plugins` folder (`~/.config/sharkord/plugins`, or
`data/plugins` in the Docker image) and enable it.

After an update, users have to **reload the app** (close the desktop app from
the tray and open it again) to get the new client.

## Development

Built from the official
[plugin-example](https://github.com/Sharkord/plugin-example) scaffold.

```bash
bun run setup   # clones the SDK and builder into .repos/ (not on npm yet)
bun run check-types
bun test
bun run build   # dist/voice-mod/, copied to SHARKORD_PLUGINS_PATH if set
bun run publish # GitHub release + PR to the plugin registry (GITHUB_TOKEN)
```

```
src/server/index.ts   actions and slash commands (ctx.voice.disconnect / setServerMute)
src/client/           native menu, call card, avatar popover and local mic prompt
src/client/dom.ts     every assumption about Sharkord's markup
src/i18n.ts           all user-facing strings, English and Portuguese
src/types.ts          the contract shared by both halves
```

---

## Português

O Sharkord deixa moderadores expulsarem alguém do servidor ou arrastarem para
outro canal de voz, mas não só tirar a pessoa da call ou mutá-la. Este plugin
faz isso, onde a gente procuraria: **clique com o botão direito na pessoa no
canal de voz** e, embaixo do controle de volume do próprio Sharkord, aparecem:

- **🔇 Mutar (servidor)** / **🔈 Desmutar (servidor)**: a pessoa não consegue se
  desmutar até um moderador tirar o mute. O áudio dela é cortado no servidor.
- **📵 Desconectar da call**: ela sai do canal de voz e continua no servidor.

Quando o moderador tira o mute, o microfone continua desligado. Se estava
ligado antes do mute nessa mesma call, a pessoa pode ligá-lo de novo pelo
botão na notificação. Os controles normais funcionam mesmo sem a notificação.

As mesmas ações também ficam no cartão da pessoa na tela da call (clique-direito),
como ícones no popover do avatar e como comandos de barra (tabela acima). Basta
o começo do nome, se não houver outro igual. As respostas são privadas. A
interface segue o idioma escolhido no Sharkord: português para `pt-BR`, inglês
para os demais.

### Permissões

Os moderadores precisam de **Usar plugins** (`USE_PLUGINS`) e **Mover membros**
(`MOVE_MEMBERS`). O servidor verifica as permissões em cada ação e comando.
Ninguém consegue desconectar ou mutar a si mesmo pelo plugin.

Depois de atualizar para o SDK v3, ative o plugin e confira a aba **Permissões**.
Libere o **menu de contexto do participante de voz**, o **cartão do usuário na
voz** e o **popover do usuário** para os cargos de moderação. Na barra lateral,
o menu nativo substitui o antigo componente de linha do usuário.

O componente opcional **Background** mostra a notificação do microfone a
participantes com **Usar plugins**. Ele não dá poderes de moderação. O Sharkord
verifica o modo aperte para falar, as permissões de voz e o clique da pessoa
antes de ligar o microfone.

### Compatibilidade

Esta versão usa o **Sharkord v0.0.35 (SDK de plugins 3)**. O menu nativo da
barra lateral mantém os controles de volume do Sharkord. Só o cartão na tela
da call ainda depende da estrutura da página em
[`src/client/dom.ts`](src/client/dom.ts).

### Instalação

Pelo marketplace em **Configurações do servidor → Plugins**, ou à mão: baixe o
`voice-mod-<versão>.tar.gz` nas
[releases](https://github.com/carlosj188/sharkord-voice-mod/releases), extraia
na pasta `plugins` do servidor (`~/.config/sharkord/plugins`, ou `data/plugins`
na imagem Docker) e ative.

Depois de uma atualização, cada pessoa precisa **recarregar o app** (fechar o app
desktop pela bandeja e abrir de novo) para pegar o cliente novo.

## License

[MIT](LICENSE)
