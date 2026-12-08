# Extra Liquid filters used in _includes and _layouts.
module SiteFilters
  # the filename if that file exists, otherwise nothing
  def file_exists(file)
    file if file && File.file?(File.join(Dir.getwd, file))
  end

  # text contents of a file
  def file_read(file)
    path = File.join(Dir.getwd, file)
    File.read(path) if File.file?(path)
  end

  # find a regex and replace it
  def regex_replace(string, search, replace)
    string.gsub(/#{search}/m, replace)
  end

  # fill a button's missing settings from its type in _data/types.yaml
  def hash_default(hash, defaults)
    return hash unless hash.is_a?(Hash) && defaults.is_a?(Hash)
    defaults.each do |key, value|
      if value.is_a?(String) && value.include?("$VALUE")
        hash[key] = value.sub("$VALUE", hash[key]) if hash[key].is_a?(String)
      elsif hash[key].nil?
        hash[key] = value
      end
    end
    hash
  end

  # Google Fonts link for the fonts and weights named in the theme file
  def google_fonts(css)
    names = css.scan(/--\S*:\s*"(.*)",?.*;/).flatten.sort.uniq
    weights = css.scan(/--\S*:\s(\d{3});/).flatten.sort.uniq
    families = names.map do |name|
      styles = [0, 1].product(weights).map { |italic, weight| "#{italic},#{weight}" }
      "&family=#{name.sub(" ", "+")}:ital,wght@#{styles.join(";")}"
    end
    "https://fonts.googleapis.com/css2?display=swap&" + families.join
  end
end

Liquid::Template.register_filter(SiteFilters)
