# Preserve source files and original URLs while resolving historical spelling variants.
module PortfolioImages
  ALIASES = {
    '17-enjoying-dinner-a-restaurant.jpg' => '17-enjoying-dinner-at-heids-grill-restaurant.jpg',
    '2-sandwich-before-tr...lburg.jpg' => '2-sandwich-before-train-to-heidelburg.jpg',
    '9-selfie-lookingd...astle.jpg' => '9-selfie-lookingdown-the-city-from-castle.jpg',
    '14-artic-circle-picture.jpg' => '14-artic-circle-pciture.jpg',
    '30-dusit-thani-christmas.jpg' => '30-dusit-thani-chirstmas.jpg',
    '10-canterbury-cathedral-fr-phto.jpg' => '10-canterburry-cathedral-friend-group-photo.jpg'
  }.freeze
end
Jekyll::Hooks.register :posts, :post_convert do |doc|
  doc.content = doc.content.gsub(/<img\b[^>]+>/i) do |tag|
    name = File.basename(tag[/src="([^"]+)"/,1].to_s)
    if PortfolioImages::ALIASES.key?(name)
      tag.sub(name, PortfolioImages::ALIASES.fetch(name))
    elsif %w[dining_1.jpg dining_2.jpg 8-seahorse-orders.jpg].include?(name)
      label = tag[/alt="([^"]*)"/,1].to_s
      label.empty? ? '' : "<small>#{label} — image unavailable</small>"
    else
      tag
    end
  end
end

# Several legacy city archives have the exact URL of their sole post.
# Prefer the complete post, keeping every distinct city archive intact.
Jekyll::Hooks.register :site, :post_read do |site|
  urls = site.posts.docs.map(&:url)
  site.pages.reject! { |p| p.url.start_with?('/history/') && urls.include?(p.url) }
  site.posts.docs.each do |doc|
    next unless doc.data['categories'].include?('history')
    path = doc.data.dig('header', 'teaser') || doc.data['cover']
    doc.data['gallery_photo'] = path if path && File.file?(site.in_source_dir(path))
  end
end
