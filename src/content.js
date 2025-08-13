function getFirstTweetText() {
  const tweet = document.querySelector('article [lang]');
  return tweet ? tweet.innerText : null;
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "GET_TWEET") {
    const tweetText = getFirstTweetText();
    sendResponse({ tweetText });
  }
});
