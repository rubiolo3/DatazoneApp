function isTokenExpired(token) {
	const arrayToken = token.split(".");
	const tokenPayload = JSON.parse(atob(arrayToken[1]));
	return Math.floor(new Date().getTime() / 1000) >= tokenPayload?.exp;
}

async function initChatbot() {
	// Specifies style options to customize the Web Chat canvas.
	// Please visit https://microsoft.github.io/BotFramework-WebChat for customization samples.
	const styleOptions = {
		// Basic Styling
		backgroundColor: "#000000",
		primaryFont: "Poppins",

		// Send box
		hideUploadButton: true,
		sendBoxBackground: "#fbfcfe",
		sendBoxButtonColor: "#000000",
		sendBoxButtonColorOnHover: undefined,
		sendBoxButtonShadeColorOnHover: undefined,
		sendBoxTextColor: "#000000",

		// Typing animation
		typingAnimationBackgroundImage:
			"url('data:image/gif;base64,R0lGODlhFwAUAPQAAGNjY8LCwvv7+wcHBwsLCxgYGCQkJFZWVgQEBAYGBggICEtLS46OjrGxse7u7gICAhQUFAUFBRYWFklJSWVlZX5+fgMDA6GhoQwMDDc3N3V1dejo6AAAAAEBAQAAAAAAACH/C05FVFNDQVBFMi4wAwEAAAAh+QQFFAAAACwAAAAAFwAUAAAFaODDcV03juVpoea4tqxKnnDbiSseuzNp3jUa7EUT+WSwI+/3sA17UFtTiKTFgCclh4g66YyppTWLJT+DqKnsu92R1Dwt992WR73tctye1Nfdc34rZlVsOW1gZ4B3I4lpSYOEYoJZVDwhACH5BAUUAA8ALAAADAAFAAYAAAUY4PMgIlIUw7M0zaJUgsMQSxAcSmIYxBMCACH5BAUUABQALAQADAAGAAYAAAUZ4EMhIzUWRTROTXMkEOMIjEQsQQAop6E8IQAh+QQFKAADACwJAAwABwAGAAAFGeBgiaQIGdggZlegQUMBbEJgPATrwniBqiEAIfkEBRQAAAAsAAAMABAABgAABR3gw1ljKZInZ64dq6JcC7ei6qZih8fcTtq3UYsTAgAh+QQFFAAPACwAAAwABQAGAAAFGODzICJSFMOzNM2iVILDEEsQHEpiGMQTAgAh+QQFFAAUACwEAAwABgAGAAAFGeBDISM1FkU0Tk1zJBDjCIxELEEAKKehPCEAIfkEBSgAAwAsCQAMAAcABgAABRngYImkCBnYIGZXoEFDAWxCYDwE68J4gaohACH5BAUUAAAALAAADAAQAAYAAAUd4MNZYymSJ2euHauiXAu3ouqmYofH3E7at1GLEwIAIfkEBRQADwAsAAAMAAUABgAABRjg8yAiUhTDszTNolSCwxBLEBxKYhjEEwIAIfkEBRQAFAAsBAAMAAYABgAABRngQyEjNRZFNE5NcyQQ4wiMRCxBACinoTwhACH5BAUoAAMALAkADAAHAAYAAAUZ4GCJpAgZ2CBmV6BBQwFsQmA8BOvCeIGqIQAh+QQFFAAAACwAAAwAEAAGAAAFHeDDWWMpkidnrh2rolwLt6LqpmKHx9xO2rdRixMCACH5BAUUAA8ALAAADAAFAAYAAAUY4PMgIlIUw7M0zaJUgsMQSxAcSmIYxBMCACH5BAUUABQALAQADAAGAAYAAAUZ4EMhIzUWRTROTXMkEOMIjEQsQQAop6E8IQAh+QQFKAADACwJAAwABwAGAAAFGeBgiaQIGdggZlegQUMBbEJgPATrwniBqiEAIfkEBRQAAAAsAAAMABAABgAABR3gw1ljKZInZ64dq6JcC7ei6qZih8fcTtq3UYsTAgAh+QQFFAAPACwAAAwABQAGAAAFGODzICJSFMOzNM2iVILDEEsQHEpiGMQTAgAh+QQFFAAUACwEAAwABgAGAAAFGeBDISM1FkU0Tk1zJBDjCIxELEEAKKehPCEAIfkEBSkAAwAsCQAMAAcABgAABRngYImkCBnYIGZXoEFDAWxCYDwE68J4gaohADs=')",
		typingAnimationHeight: 20,
		typingAnimationWidth: 23,

		//Avatars
		botAvatarBackgroundColor: "#000000",
		botAvatarImage: "../static/assets/chatbot-bubble-icon.svg",
		botAvatarInitials: "",
		userAvatarBackgroundColor: "#000000",
		userAvatarImage: "../static/assets/chatbot-user-icon.svg",
		userAvatarInitials: "",

		//Bubble
		bubbleBackground: "#fbfcfe",
		bubbleFromUserBackground: "#fbfcfe",
		bubbleFromUserBorderRadius: 5,
		bubbleFromUserTextColor: "#000000",
		bubbleTextColor: "#000000",
		bubbleBorderRadius: 5,
		accent: "#000000",
	};

	// Specifies the token endpoint URL.
	// To get this value, visit Copilot Studio > Settings > Channels > Mobile app page.
	const tokenEndpointURL = new URL(
		"https://default344979d0d31d4c578ba0491aff4aca.ed.environment.api.powerplatform.com/powervirtualagents/botsbyschema/crc31_copilot/directline/token?api-version=2022-03-01-preview"
	);

	const locale = "ES-es";

	const apiVersion = tokenEndpointURL.searchParams.get("api-version");

	let token = localStorage.getItem("chatbotToken");

	const directLineURL = await fetch(
		new URL(
			`/powervirtualagents/regionalchannelsettings?api-version=${apiVersion}`,
			tokenEndpointURL
		)
	)
		.then((response) => {
			if (!response.ok) {
				throw new Error("Failed to retrieve regional channel settings.");
			}

			return response.json();
		})
		.then(({ channelUrlsById: { directline } }) => directline);

	if (!token || isTokenExpired(token)) {
		token = await fetch(tokenEndpointURL)
			.then((response) => {
				if (!response.ok) {
					throw new Error("Failed to retrieve Direct Line token.");
				}

				return response.json();
			})
			.then(({ token }) => {
				//Save the token to maintain the conversation across page navigation
				// Guardar el correo en localStorage
				localStorage.setItem("chatbotToken", token);
				return token;
			});
	}

	// The "token" variable is the credentials for accessing the current conversation.
	// To maintain conversation across page navigation, save and reuse the token.

	// The token could have access to sensitive information about the user.
	// It must be treated like user password.

	const directLine = WebChat.createDirectLine({
		domain: new URL("v3/directline", directLineURL),
		token,
	});

	// Sends "startConversation" event when the connection is established.

	const subscription = directLine.connectionStatus$.subscribe({
		next(value) {
			if (value === 2) {
				directLine
					.postActivity({
						localTimezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
						locale,
						name: "startConversation",
						type: "event",
					})
					.subscribe();

				// Only send the event once, unsubscribe after the event is sent.
				subscription.unsubscribe();
			}
		},
	});

	WebChat.renderWebChat(
		{ directLine, locale, styleOptions },
		document.getElementById("webchat")
	);
}

initChatbot();
