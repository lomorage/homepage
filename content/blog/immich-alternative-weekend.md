+++
title = "Immich Is Great, but My Family Needed Something Simpler"
description = "Immich is the best-known self-hosted Google Photos alternative. Here is where it shines, where families get stuck, and how Lomorage solves the same problem in one weekend with no Docker."
tags = ["Immich", "Google Photos", "self-hosted", "photo backup", "Lomorage"]
categories = ["Guides"]
date = "2026-12-28"
banner = "/img/app/lomomobile-gallery.jpg"
related = ["google-photos-alternative", "backup-iphone-photos-without-icloud", "backup-phone-photos-to-nas"]

[[faq]]
q = "Is Lomorage a good Immich alternative?"
a = "If you want the most features and enjoy running Docker, Immich is hard to beat. If you want family phones backing up to a home computer with the least setup and maintenance, Lomorage installs with one command on Windows or Mac, needs no Docker or database, and stores regular files you can browse without the app."

[[faq]]
q = "Does Lomorage need Docker?"
a = "No. On Windows and macOS it installs as a normal desktop app. Linux, Raspberry Pi and NAS packages are available, and Docker is optional, not required."

[[faq]]
q = "Can I switch from Immich or Google Photos to Lomorage?"
a = "Your photos are regular files in both cases. Point Lomorage at a folder on your computer or NAS, install the phone app, and new photos back up automatically in original quality. Existing folders can be imported into the library, and the Lomorage Importer tool on Windows and macOS imports Google Photos Takeout ZIP files directly."
+++

Full disclosure first: I am one of the developers of Lomorage. I also genuinely like Immich. It is the best-known self-hosted Google Photos alternative for a reason, and if you run a homelab, you have probably tried it.

So why write this? Because the people who ask me for help are rarely homelabbers. They are parents whose phones are full, whose iCloud bill keeps growing, and who tried Immich on a Saturday and gave up by Sunday. This post is about that gap.

<!--more-->

## Where Immich is great

Credit where due. Immich gives you a polished Google Photos-like timeline, face recognition, smart search, shared albums, and a big active community. If you already run Docker and enjoy maintaining a small stack of services, it is a strong default.

## Where families get stuck

The friction is not the app. It is everything around it:

- **Docker first.** Before the first photo backs up, you are installing Docker, editing a compose file, and keeping PostgreSQL, Redis and a machine-learning container healthy.
- **Updates are a chore.** Immich moves fast, which is good, but major upgrades sometimes need manual steps. Miss a few months and upgrading gets scary.
- **Remote access is homework.** Away from home, you need a reverse proxy, a domain, or a VPN before the app can reach your server.
- **The library lives in its system.** Your files are on disk, but the organization, faces and search live in Immich's database. Leaving means starting that work over.

None of this matters if maintaining a server is your hobby. It matters a lot if you just want your kid's photos safe and your phone storage back.

## The weekend version: Lomorage

Lomorage was built for the second group. The whole setup is:

1. Run one command on the family computer (Windows or Mac), or install the package on a NAS or Raspberry Pi.
2. A setup page opens with a QR code.
3. Install the phone app, scan the code, and backup starts over home Wi-Fi.

No Docker, no database to babysit, no domain or port forwarding for the basic setup. Photos and videos land on your own disk as regular files in original quality, Live Photos included, in folders you can open with any file manager. If you stop using Lomorage tomorrow, your library is still just your files.

The parts people usually miss from Google Photos are there too: automatic backup, one-tap free-up-space after backup, and AI search by scene, person, place and the text inside screenshots. The AI runs on the phone, so the home computer only stores files and even an old PC or Raspberry Pi keeps up. Each family member gets their own library on the same machine.

## Honest trade-offs

Lomorage is not Immich with a different logo. Immich has the larger community, more power-user features, and a web experience closer to Google Photos. If you manage hundreds of thousands of photos and love filtering by camera, lens and metadata, Immich or its forks will make you happier.

Lomorage trades some of that depth for a setup a non-technical family member can keep running: a desktop app that updates itself, regular files, and nothing to maintain. The desktop and server side is free and the server is open source; the phone apps are a one-time purchase, no subscription.

## Which one should you pick?

- You run Docker already and like it: **Immich**.
- You want the family phones backing up this weekend, on the computer you already own, with nobody becoming the household sysadmin: **Lomorage**.
- You are not sure: both keep your originals on your own disk, so trying one does not lock you out of the other.

Search "Lomorage" in the App Store or Google Play, and see the [installation guide](/docs/Installation/) for the one-command setup. Questions and criticism welcome; the server code is on [GitHub](https://github.com/lomorage).
