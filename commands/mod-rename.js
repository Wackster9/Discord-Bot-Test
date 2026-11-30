const djs = require('discord.js');
const settings = require('../settings.json');
module.exports.interaction = async (interaction, game) => {
	await interaction.deferReply();
	const name = interaction.options.getString('name');
	const country = game.getCountry(interaction.options.getString('country'));

	if (!country) return await interaction.editReply('That country doesn\'t exist');
	if (parseInt(name).toString() == name)
		return await interaction.editReply('You cannot name your country a number.');
	if (game.getCountry(name))
		return await interaction.editReply('You cannot change your name to that of another country.')

	for (let i = 0; i < game.fronts.length; i++) {
		for (let j = 0; j < game.fronts[i].attackers.length; j++) {
			if (game.fronts[i].attackers[j].country === country)
				game.fronts[i].attackers[j].country = name;
		}
		for (let j = 0; j < game.fronts[i].defenders.length; j++) {
			if (game.fronts[i].defenders[j].country === country)
				game.fronts[i].defenders[j].country = name;
		}

		const objects = [
			game.fronts[i].attackerArmies,
			game.fronts[i].defenderArmies,
			game.fronts[i].attackerTanks,
			game.fronts[i].defenderTanks
		];

		for (const obj of objects) {
			if (Object.hasOwn(obj, country.country)) {
				obj[name] = obj[country.country];
				delete obj[country.country];
			}
		}
		//idrk how this last part works
	}
	country.country = name;

	const embed = new djs.EmbedBuilder()
		.setTimestamp()
		.setColor(settings.color)
		.setFooter({ text: `Changed by ${interaction.member.displayName}`, iconURL: interaction.member.displayAvatarURL() })
		.setTitle(`Country name changed`)
		.setDescription(`${country.flag} ${interaction.options.getString('country')} has been changed to ${name}!`);

	await interaction.editReply({ embeds: [embed] });
};
module.exports.button = async interaction => { };
module.exports.application_command = () => {
	return new djs.SlashCommandBuilder()
		.setName('mod-rename')
		.setDescription('Rename a country')
		.setDefaultMemberPermissions(djs.PermissionsBitField.Flags.Administrator)
		.addStringOption(option =>
			option
				.setName('country')
				.setDescription('The country you want to name')
				.setRequired(true)
				.setMaxLength(settings.maxCountryNameLength),
		)
		.addStringOption(option =>
			option
				.setName('name')
				.setDescription('The name you want to set your country to')
				.setRequired(true)
				.setMaxLength(settings.maxCountryNameLength),

		);

};
