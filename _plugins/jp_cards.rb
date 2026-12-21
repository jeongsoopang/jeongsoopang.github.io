# Group posts without changing their original category-based permalinks.
require 'cgi'
require 'uri'

Jekyll::Hooks.register :site, :post_read do |site|
  site.posts.docs.each do |post|
    keys = Array(post.data['categories']).map { |c| c.to_s.downcase.strip.gsub(/[\s_\/]+/, '-') }
    keys << 'recent'
    keys << 'projects' if keys.include?('project')
    keys << 'ios-android' if (keys & %w[ios android]).any?
    keys << 'development' if (keys & %w[projects ios-android]).any?
    keys << 'drone-papers' if (keys & %w[paper-review paper-reviews drone-paper]).any?
    keys << 'world-model-papers' if keys.include?('world-model-paper')
    keys << 'notes' if (keys & %w[ai drone os bayesian drone-papers world-model-papers]).any?
    year = post.data['paper_year'] || post.date.year
    %w[drone-papers world-model-papers].each do |k|
      keys << "#{k}-#{year}" if keys.include?(k)
    end
    post.data['jp_keys'] = keys.uniq
  end
end

Jekyll::Hooks.register :posts, :post_convert do |post|
  tag = post.content.to_s.gsub(/<!--.*?-->/m, '')[/<img\b[^>]*>/i]
  src = tag && tag[/\s(?:src|data-src)\s*=\s*["']([^"']+)["']/i, 1]
  next if src.to_s.empty?
  src = CGI.unescapeHTML(src.strip)
  next if src.match?(/\A(?!https?:)[a-z][\w+.-]*:/i)
  begin
    src = URI.join('https://jeongsoopang.github.io',post.url,src.gsub(' ', '%20')).request_uri unless src.start_with?('/', 'https://', 'http://')
    post.data['jp_cover'] = src
  rescue URI::Error
    next
  end
end
