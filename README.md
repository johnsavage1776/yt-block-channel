
# YouTube Block Channel
  
## Description
  
This extension requires uBlock Origin and a GitHub account
  
It adds a **Block Channel** option to the three-dot menu below a YouTube video. When selected, the channel name is added to a file in a GitHub repository that you create in advance. You can add that file to uBlock Origin’s custom filter lists. You can also remove channels from the block list on the extension’s Options page.
  
## Installation

- Install uBlock Origin (if you haven’t already):  
    [https://addons.mozilla.org/en-US/firefox/addon/ublock-origin/](https://addons.mozilla.org/en-US/firefox/addon/ublock-origin/)
    
- Set up GitHub. Create a public repository, such as `yt-blocklist`. uBlock Origin can’t access a private repository, so anyone will be able to see which channels you’ve blocked.
    
    Create a fine-grained personal access token with access limited to that repository and Contents: Read and write permissions:  
    [https://github.com/settings/personal-access-tokens/new](https://github.com/settings/personal-access-tokens/new)
    
- Open `about:addons`, go to the extension’s preferences, and enter your repository and token. Click Save and sync.
    
    Example:
    
    Repository (username/repo)  
    `<github-username>/yt-blocklist`
    
    File path  
    `youtube-blocklist.txt`
    
- Subscribe to the list in uBlock Origin.
    
    In uBlock Origin’s dashboard, open Filter lists, select Import, paste the URL below with your details, and apply the changes:
    
    `https://raw.githubusercontent.com/USERNAME/REPO/HEAD/youtube-blocklist.txt`

## Authors

Claude Sonnet 5.6, except for this README and some formatting.

## License

MIT
