require('dotenv').config();
const { Client, GatewayIntentBits, PermissionFlagsBits } = require('discord.js');

// Use variáveis de ambiente para segurança
const TOKEN = process.env.DISCORD_TOKEN;

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers
  ]
});

client.once('clientReady', () => {
  console.log(`✅ Bot online como ${client.user.tag}`);
  
  // Define o status do bot
  client.user.setPresence({
    activities: [{ name: 'Mazzaropi jeca tatu', type: 3 }], // type: 3 = Assistindo
    status: 'online'
  });
});

client.on('messageCreate', async (message) => {
  // Ignora mensagens de bots
  if (message.author.bot) return;

  // Verifica se a mensagem começa com !cargo ou !remover
  const isAddCommand = message.content.startsWith('!cargo');
  const isRemoveCommand = message.content.startsWith('!remover');
  
  if (!isAddCommand && !isRemoveCommand) return;

  // Verifica se o usuário tem permissão de gerenciar cargos
  if (!message.member.permissions.has(PermissionFlagsBits.ManageRoles)) {
    return message.reply('❌ Você não tem permissão para usar este comando!');
  }

  // Pega o membro mencionado
  const targetMember = message.mentions.members.first();
  
  if (!targetMember) {
    return message.reply(`❌ Você precisa mencionar um usuário! Exemplo: \`${isAddCommand ? '!cargo' : '!remover'} @user @Cargo1 @Cargo2\``);
  }

  // Pega todos os cargos mencionados
  const roles = message.mentions.roles;
  
  if (roles.size === 0) {
    return message.reply(`❌ Você precisa mencionar pelo menos um cargo! Exemplo: \`${isAddCommand ? '!cargo' : '!remover'} @user @Cargo1 @Cargo2\``);
  }

  // Verifica permissões para cada cargo
  const rolesArray = Array.from(roles.values());
  const invalidRoles = [];

  for (const role of rolesArray) {
    // Verifica se o bot tem permissão para gerenciar esse cargo
    if (message.guild.members.me.roles.highest.position <= role.position) {
      invalidRoles.push(`${role.name} (acima do cargo do bot)`);
    }
  }

  if (invalidRoles.length > 0) {
    return message.reply({
      content: `❌ Não posso atribuir estes cargos:\n${invalidRoles.join('\n')}`,
      files: ['https://media.tenor.com/_Jp1JjMshIwAAAAM/mazzaropi-jeca-tatu.gif']
    });
  }

  try {
    // Adiciona ou remove os cargos ao membro
    if (isAddCommand) {
      await targetMember.roles.add(rolesArray);
    } else {
      await targetMember.roles.remove(rolesArray);
    }
    
    const rolesNames = rolesArray.map(r => r.name).join(', ');
    const action = isAddCommand ? 'atribuído(s)' : 'removido(s)';
    
    message.reply({
      content: `✅ ${rolesArray.length} cargo(s) ${action} com sucesso para ${targetMember.user.tag}!\n**Cargos:** ${rolesNames}`,
      files: ['https://media.tenor.com/jK3mUIm9j9IAAAAM/mazzaropi-jeca-tatu.gif']
    });
  } catch (error) {
    console.error(error);
    message.reply({
      content: '❌ Ocorreu um erro ao tentar atribuir o cargo!',
      files: ['https://media.tenor.com/_Jp1JjMshIwAAAAM/mazzaropi-jeca-tatu.gif']
    });
  }
});

client.login(TOKEN);