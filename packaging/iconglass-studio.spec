# RPM for Fedora, built straight from electron-builder's linux-unpacked folder.
# Built by packaging/build-rpm.sh; do not run rpmbuild on this file by hand.
%global debug_package %{nil}
%global __strip /bin/true
%global _build_id_links none
# Electron ships its own libraries; don't let rpm turn every bundled .so into a requirement.
AutoReqProv: no

Name:           iconglass-studio
Version:        %{app_version}
Release:        1%{?dist}
Summary:        Make Liquid Glass app icons
License:        MIT
URL:            https://designedbysaf.site
ExclusiveArch:  x86_64
Requires:       gtk3 nss alsa-lib libXtst at-spi2-core libdrm mesa-libgbm xdg-utils

%description
Iconglass Studio is an Icon Composer for Linux: Liquid Glass app icons with
layers, groups, per-appearance colours and .icon files for Xcode.
Built on Liquid Composer (MIT).

%install
mkdir -p %{buildroot}/opt/%{name} %{buildroot}%{_bindir} %{buildroot}%{_datadir}/applications %{buildroot}%{_datadir}/icons/hicolor/512x512/apps
cp -a %{app_dir}/. %{buildroot}/opt/%{name}/
ln -s /opt/%{name}/iconglass-studio %{buildroot}%{_bindir}/iconglass-studio
install -m 644 %{app_icon} %{buildroot}%{_datadir}/icons/hicolor/512x512/apps/%{name}.png
cat > %{buildroot}%{_datadir}/applications/%{name}.desktop <<EOF
[Desktop Entry]
Name=Iconglass Studio
Comment=Make Liquid Glass app icons
Exec=/opt/%{name}/iconglass-studio %U
Icon=%{name}
Type=Application
Categories=Graphics;Design;
StartupWMClass=iconglass-studio
Terminal=false
EOF

%files
/opt/%{name}
%{_bindir}/iconglass-studio
%{_datadir}/applications/%{name}.desktop
%{_datadir}/icons/hicolor/512x512/apps/%{name}.png

%post
# Chromium's sandbox helper must be setuid root, as electron-builder's own rpm does.
chmod 4755 /opt/%{name}/chrome-sandbox || :
touch -c %{_datadir}/icons/hicolor &>/dev/null || :
update-desktop-database %{_datadir}/applications &>/dev/null || :

%postun
update-desktop-database %{_datadir}/applications &>/dev/null || :
