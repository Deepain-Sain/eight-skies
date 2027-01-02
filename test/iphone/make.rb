# The smallest project that can hold a test which taps through other apps
require 'xcodeproj'
p = Xcodeproj::Project.new('Look.xcodeproj')
host = p.new_target(:application, 'Host', :ios, '17.0'); look = p.new_target(:ui_test_bundle, 'Look', :ios, '17.0')
host.add_file_references([p.new_group('Host').new_file('Host.swift')]); look.add_file_references([p.new_group('Look').new_file('Look.swift')]); look.add_dependency(host)
[host, look].each do |t|
  t.build_configurations.each { |c| c.build_settings.merge!('PRODUCT_BUNDLE_IDENTIFIER' => "io.github.deepainsain.look.#{t.name.downcase}", 'PRODUCT_NAME' => t.name, 'GENERATE_INFOPLIST_FILE' => 'YES', 'INFOPLIST_KEY_UILaunchScreen_Generation' => 'YES', 'SWIFT_VERSION' => '5.0', 'CODE_SIGN_IDENTITY' => '-', 'CODE_SIGN_STYLE' => 'Manual', 'TARGETED_DEVICE_FAMILY' => '1') }
end
look.build_configurations.each { |c| c.build_settings['TEST_TARGET_NAME'] = 'Host' }
p.save
s = Xcodeproj::XCScheme.new; s.add_build_target(host); s.add_test_target(look); s.set_launch_target(host); s.save_as(p.path, 'Look')
