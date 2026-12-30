# Changelog

## [0.13.0](https://github.com/patchloom/patchloom-vscode/compare/patchloom-v0.12.0...patchloom-v0.13.0) (2026-12-30)


### Features

* align the extension with Patchloom CLI 0.41.1 ([#362](https://github.com/patchloom/patchloom-vscode/issues/362)) ([9e33788](https://github.com/patchloom/patchloom-vscode/commit/9e33788ea34c3d8e40acddbc8e956a41c2f7c6c2))


### Bug Fixes

* keep batch misses and scratch files inside the workspace ([#364](https://github.com/patchloom/patchloom-vscode/issues/364)) ([feddad0](https://github.com/patchloom/patchloom-vscode/commit/feddad0aff53067d23b7216d1e33f5190ff9fcd8))

## [0.12.0](https://github.com/patchloom/patchloom-vscode/compare/patchloom-v0.11.1...patchloom-v0.12.0) (2026-12-20)


### Features

* align the extension with Patchloom CLI 0.40.0 ([#351](https://github.com/patchloom/patchloom-vscode/issues/351)) ([02084c7](https://github.com/patchloom/patchloom-vscode/commit/02084c73ad6b11b7d0186672696d913c8e83235e))

## [0.11.1](https://github.com/patchloom/patchloom-vscode/compare/patchloom-v0.11.0...patchloom-v0.11.1) (2026-12-03)


### Bug Fixes

* drop the unused realpath seed in normalizeRealFilePath ([#343](https://github.com/patchloom/patchloom-vscode/issues/343)) ([b97b5f8](https://github.com/patchloom/patchloom-vscode/commit/b97b5f81e135e693445884cd56f22568138a11c0))
* kill the Windows cmd.exe shim process tree ([#344](https://github.com/patchloom/patchloom-vscode/issues/344)) ([06bf562](https://github.com/patchloom/patchloom-vscode/commit/06bf562e823f32b28664e5fd297cb058fb7b91a2))
* map Quick Action hints from the suggested operation only ([#341](https://github.com/patchloom/patchloom-vscode/issues/341)) ([d1272d7](https://github.com/patchloom/patchloom-vscode/commit/d1272d7469cc4ace65091770f764836b53f38bf7))

## [0.11.0](https://github.com/patchloom/patchloom-vscode/compare/patchloom-v0.10.0...patchloom-v0.11.0) (2026-11-28)


### Features

* align the extension with Patchloom CLI 0.37.11 ([#337](https://github.com/patchloom/patchloom-vscode/issues/337)) ([9e8c05a](https://github.com/patchloom/patchloom-vscode/commit/9e8c05a043a9075c093ab5967ba52482a40f0a3f))


### Bug Fixes

* refuse a release merge when the guard cannot read the PR ([#335](https://github.com/patchloom/patchloom-vscode/issues/335)) ([3c9156a](https://github.com/patchloom/patchloom-vscode/commit/3c9156aaf5e6ff737a077dc8cddf2912027c6ce2))

## [0.10.0](https://github.com/patchloom/patchloom-vscode/compare/patchloom-v0.9.2...patchloom-v0.10.0) (2026-11-23)


### Features

* align the extension with Patchloom CLI 0.37.10 ([#331](https://github.com/patchloom/patchloom-vscode/issues/331)) ([1226a31](https://github.com/patchloom/patchloom-vscode/commit/1226a3151af04d47d4f061a3e2fb45e3a84b1ff0))


### Bug Fixes

* correct status and install messages when the CLI cannot be used ([#333](https://github.com/patchloom/patchloom-vscode/issues/333)) ([3996f6a](https://github.com/patchloom/patchloom-vscode/commit/3996f6ace89aa45ddf50bfd7947f9a6277819896))
* drive the UI command palette through the visible quick input ([#334](https://github.com/patchloom/patchloom-vscode/issues/334)) ([2fdd02f](https://github.com/patchloom/patchloom-vscode/commit/2fdd02f92d72155d2fa5e26a7e30c41a56a11869))

## [0.9.2](https://github.com/patchloom/patchloom-vscode/compare/patchloom-v0.9.1...patchloom-v0.9.2) (2026-10-22)


### Bug Fixes

* align the extension with Patchloom CLI 0.37.5 ([#296](https://github.com/patchloom/patchloom-vscode/issues/296)) ([7ca1b8e](https://github.com/patchloom/patchloom-vscode/commit/7ca1b8e803561b8d34aa3ca1b7929d195233cd57))
* make palette, preview, and MCP setup match the CLI ([#317](https://github.com/patchloom/patchloom-vscode/issues/317)) ([303909a](https://github.com/patchloom/patchloom-vscode/commit/303909a6ba37216f63604021ab4a0af2d7e9432d))
* stage outside patches under the gitignored directory ([#318](https://github.com/patchloom/patchloom-vscode/issues/318)) ([2c80211](https://github.com/patchloom/patchloom-vscode/commit/2c80211ae327bdecfd49e7046a23da8c687ce0f9))
* stop Batch Apply when the plan changes after the dry run ([#319](https://github.com/patchloom/patchloom-vscode/issues/319)) ([7eb4906](https://github.com/patchloom/patchloom-vscode/commit/7eb4906183cf0a3151e0efe2a9a38c3f8faafc8e))

## [0.9.1](https://github.com/patchloom/patchloom-vscode/compare/patchloom-v0.9.0...patchloom-v0.9.1) (2026-10-09)


### Bug Fixes

* align the extension with Patchloom CLI 0.37.1 ([#289](https://github.com/patchloom/patchloom-vscode/issues/289)) ([1e786af](https://github.com/patchloom/patchloom-vscode/commit/1e786af5faa8c562d3485df2d6c95fc37d448aa9))
* correct MCP setup and command result messages ([#287](https://github.com/patchloom/patchloom-vscode/issues/287)) ([463a4fc](https://github.com/patchloom/patchloom-vscode/commit/463a4fcc3d51ab7ca980a3955b31aeb69683519b))
* keep CLI stderr when a Quick Action times out ([#290](https://github.com/patchloom/patchloom-vscode/issues/290)) ([10c548a](https://github.com/patchloom/patchloom-vscode/commit/10c548a2b52caa3178a9d6a4f4d661a5d55ad428))

## [0.9.0](https://github.com/patchloom/patchloom-vscode/compare/patchloom-v0.8.0...patchloom-v0.9.0) (2026-09-28)


### Features

* align the extension with Patchloom CLI 0.37.0 ([#285](https://github.com/patchloom/patchloom-vscode/issues/285)) ([aab9eba](https://github.com/patchloom/patchloom-vscode/commit/aab9ebae2cd978ef610bbbeaaf2bf179d2ef67e2))


### Bug Fixes

* reject missing files under a symlinked directory ([#284](https://github.com/patchloom/patchloom-vscode/issues/284)) ([fb6b2c2](https://github.com/patchloom/patchloom-vscode/commit/fb6b2c231a9069ef26ece54c029e75d7fff06f8d))
* require Node 22 for vsce 4 packaging ([#282](https://github.com/patchloom/patchloom-vscode/issues/282)) ([d1ceafa](https://github.com/patchloom/patchloom-vscode/commit/d1ceafab11dfade44e0ce36557a4aff4444cd6d5))

## [0.8.0](https://github.com/patchloom/patchloom-vscode/compare/patchloom-v0.7.0...patchloom-v0.8.0) (2026-09-18)


### Features

* align extension with patchloom CLI 0.34.0 ([#273](https://github.com/patchloom/patchloom-vscode/issues/273)) ([4fe432b](https://github.com/patchloom/patchloom-vscode/commit/4fe432bf929c9c3be1f1774a323bbd30dd086141))
* align extension with patchloom CLI 0.35.0 ([#275](https://github.com/patchloom/patchloom-vscode/issues/275)) ([d1aefd1](https://github.com/patchloom/patchloom-vscode/commit/d1aefd187da18daf712a14bb3cd22fcaf4356030))

## [0.7.0](https://github.com/patchloom/patchloom-vscode/compare/patchloom-v0.6.0...patchloom-v0.7.0) (2026-09-08)


### Features

* align extension with patchloom CLI 0.33.0 ([#265](https://github.com/patchloom/patchloom-vscode/issues/265)) ([d32c848](https://github.com/patchloom/patchloom-vscode/commit/d32c848027fe2360aae4c8b9d2fc9a61fcc87087))

## [0.6.0](https://github.com/patchloom/patchloom-vscode/compare/patchloom-v0.5.0...patchloom-v0.6.0) (2026-08-28)


### Features

* add doc update, delete-where, and patch apply Quick Actions ([#246](https://github.com/patchloom/patchloom-vscode/issues/246)) ([cb81c51](https://github.com/patchloom/patchloom-vscode/commit/cb81c51e1c1c9ba9ac44cfbe6883946c894a42de))


### Bug Fixes

* assemble Quick Action argv for clap operands and dash values ([#257](https://github.com/patchloom/patchloom-vscode/issues/257)) ([c2151ae](https://github.com/patchloom/patchloom-vscode/commit/c2151ae5d4c9862ca9f7e793333f6592085c19af))
* compare Update Patchloom to the managed binary ([#244](https://github.com/patchloom/patchloom-vscode/issues/244)) ([6af72fa](https://github.com/patchloom/patchloom-vscode/commit/6af72fa93bd28eea5201f65ce13273fcafdd51b7))
* construct McpStdioServerDefinition positionally and pass env ([#250](https://github.com/patchloom/patchloom-vscode/issues/250)) ([7cf2d7b](https://github.com/patchloom/patchloom-vscode/commit/7cf2d7bcd6c316ea7dd005b27847594ebcf36b2e))
* do not treat Cursor servers-only MCP files as configured ([#253](https://github.com/patchloom/patchloom-vscode/issues/253)) ([9d896a0](https://github.com/patchloom/patchloom-vscode/commit/9d896a08aa8a2976c16b163342121889ed138b9d))
* do not wipe JSONC MCP configs when adding Patchloom ([#248](https://github.com/patchloom/patchloom-vscode/issues/248)) ([c36ba6d](https://github.com/patchloom/patchloom-vscode/commit/c36ba6da0c368cc2d4be0f6d74527e5b3363de11))
* honor setting PATH remediations and register native MCP ([#249](https://github.com/patchloom/patchloom-vscode/issues/249)) ([62c0e5f](https://github.com/patchloom/patchloom-vscode/commit/62c0e5fb5fec84fe7d50efc52236f0d33896482d))
* pass dash-looking operands after -- ([#256](https://github.com/patchloom/patchloom-vscode/issues/256)) ([2c2973a](https://github.com/patchloom/patchloom-vscode/commit/2c2973a06a8e67444280af2b5b8c8c4000967627))
* set native MCP server cwd to the workspace folder ([#251](https://github.com/patchloom/patchloom-vscode/issues/251)) ([c8ecfa0](https://github.com/patchloom/patchloom-vscode/commit/c8ecfa09eeb6e53506752f06cb847d0dc3ec018e))
* stage symlink patches and honor space-form doc update hints ([#247](https://github.com/patchloom/patchloom-vscode/issues/247)) ([6d416a3](https://github.com/patchloom/patchloom-vscode/commit/6d416a331f437bcb75f36b001f1596b0091a7a92))
* treat --apply/--contain as flags, not user text ([#254](https://github.com/patchloom/patchloom-vscode/issues/254)) ([ebbd3b9](https://github.com/patchloom/patchloom-vscode/commit/ebbd3b9ef4e85827f13c4ffc28ca06c4ad23dfa7))
* write Cursor MCP config under mcpServers ([#252](https://github.com/patchloom/patchloom-vscode/issues/252)) ([6b54013](https://github.com/patchloom/patchloom-vscode/commit/6b54013884f12226ad7ba5eebd432b6dc3815bad))

## [0.5.0](https://github.com/patchloom/patchloom-vscode/compare/patchloom-v0.4.0...patchloom-v0.5.0) (2026-08-28)


### Features

* align extension with patchloom CLI 0.31.0 ([#234](https://github.com/patchloom/patchloom-vscode/issues/234)) ([41dc970](https://github.com/patchloom/patchloom-vscode/commit/41dc97013c50b8e5a902cd47f19f78c5c8e6006f))


### Bug Fixes

* harden CLI env and align MPI follow-ups with CLI 0.31 ([#236](https://github.com/patchloom/patchloom-vscode/issues/236)) ([33c0b85](https://github.com/patchloom/patchloom-vscode/commit/33c0b852e46ee61781f52e5938944e3ea06ead59))
* refresh native MCP when settings or trust change ([#241](https://github.com/patchloom/patchloom-vscode/issues/241)) ([5d8e65d](https://github.com/patchloom/patchloom-vscode/commit/5d8e65deb0857c7ad498e1bf1d1cdea9e340a0b9))
* share one --version probe on activation ([#240](https://github.com/patchloom/patchloom-vscode/issues/240)) ([91a3b0b](https://github.com/patchloom/patchloom-vscode/commit/91a3b0b8f9a44d341b6a336d601da68ee3aa86f8))
* show search, undo, and patch-merge results without trace ([#237](https://github.com/patchloom/patchloom-vscode/issues/237)) ([aa993d8](https://github.com/patchloom/patchloom-vscode/commit/aa993d8d041859953b1998900adb4c9c434a17c7))
* write CLI failures to Output and register MCP after install ([#238](https://github.com/patchloom/patchloom-vscode/issues/238)) ([1f6f06f](https://github.com/patchloom/patchloom-vscode/commit/1f6f06f2d52041cc6a3150504f3e5922b2c37a14))

## [0.4.0](https://github.com/patchloom/patchloom-vscode/compare/patchloom-v0.3.0...patchloom-v0.4.0) (2026-08-10)


### Features

* align extension with patchloom CLI 0.28.0 ([#226](https://github.com/patchloom/patchloom-vscode/issues/226)) ([8bad5bd](https://github.com/patchloom/patchloom-vscode/commit/8bad5bd338088b0a92d37c922906bc87538ff381))


### Bug Fixes

* do not offer managed update for outdated PATH/setting CLI ([e521f1e](https://github.com/patchloom/patchloom-vscode/commit/e521f1ee77ff3545b8267f2590fbd9b5e7266312))
* remediation respects PATH vs managed resolution order ([#229](https://github.com/patchloom/patchloom-vscode/issues/229)) ([e521f1e](https://github.com/patchloom/patchloom-vscode/commit/e521f1ee77ff3545b8267f2590fbd9b5e7266312))
* unify CLI remediation and clear npm audit findings ([#228](https://github.com/patchloom/patchloom-vscode/issues/228)) ([208b497](https://github.com/patchloom/patchloom-vscode/commit/208b497179e40a728de35eec92fc8b1498b85e69))

## [0.3.0](https://github.com/patchloom/patchloom-vscode/compare/patchloom-v0.2.0...patchloom-v0.3.0) (2026-07-31)


### Features

* agent-rules surface and MCP core pack options ([#219](https://github.com/patchloom/patchloom-vscode/issues/219)) ([e13444a](https://github.com/patchloom/patchloom-vscode/commit/e13444ad86e0c9d870edbba55c3a27d0649270ef))
* align extension with patchloom CLI 0.24.0 ([#218](https://github.com/patchloom/patchloom-vscode/issues/218)) ([72d6b0e](https://github.com/patchloom/patchloom-vscode/commit/72d6b0eb5e8a7da9aafcf4d389b39020661f82d0))


### Bug Fixes

* MPI cycle — CLI 0.19 docs, brace-expansion audit, AGENTS refresh ([#217](https://github.com/patchloom/patchloom-vscode/issues/217)) ([e4b84bd](https://github.com/patchloom/patchloom-vscode/commit/e4b84bd6bef39be415b35cae8d849eb21c82a847))
* stop claiming non-release after ALLOW_RELEASE_MERGE bypass ([#213](https://github.com/patchloom/patchloom-vscode/issues/213)) ([bd17b59](https://github.com/patchloom/patchloom-vscode/commit/bd17b59db81dbe1c80e5955ef9b1140f3e70f8a5))

## [0.2.0](https://github.com/patchloom/patchloom-vscode/compare/patchloom-v0.1.0...patchloom-v0.2.0) (2026-07-24)


### Features

* align extension with patchloom CLI 0.18.0 ([#210](https://github.com/patchloom/patchloom-vscode/issues/210)) ([ac724cf](https://github.com/patchloom/patchloom-vscode/commit/ac724cfa0eceaa0f71d941ce21f1d0d615ef95f1))
* align with patchloom CLI 0.16.0 and multi-doc merge selector ([#207](https://github.com/patchloom/patchloom-vscode/issues/207)) ([5a1211d](https://github.com/patchloom/patchloom-vscode/commit/5a1211dd3ab759105f679b309f529f1b4c1f377d))
* line-oriented insert Quick Actions and npm audit hardening ([#209](https://github.com/patchloom/patchloom-vscode/issues/209)) ([96dc31e](https://github.com/patchloom/patchloom-vscode/commit/96dc31ec196eff6aa1161ebcab3b0f0591a4d5d5))

## [0.1.0](https://github.com/patchloom/patchloom-vscode/compare/patchloom-v0.0.9...patchloom-v0.1.0) (2026-07-18)


### Features

* align extension with patchloom CLI 0.15.2 ([#198](https://github.com/patchloom/patchloom-vscode/issues/198)) ([5acd69b](https://github.com/patchloom/patchloom-vscode/commit/5acd69b676679d9f26225f75fcef822249783778))

## [0.0.9](https://github.com/patchloom/patchloom-vscode/compare/patchloom-v0.0.8...patchloom-v0.0.9) (2026-07-08)


### Features

* optional CLI 0.10 product gaps (prepend, contain, agent-rules) ([#189](https://github.com/patchloom/patchloom-vscode/issues/189)) ([f268e1f](https://github.com/patchloom/patchloom-vscode/commit/f268e1f887b9ae0bea033aad8f58c339b304a471))


### Bug Fixes

* align create Quick Action and docs with patchloom 0.10 ([#188](https://github.com/patchloom/patchloom-vscode/issues/188)) ([8eb26ca](https://github.com/patchloom/patchloom-vscode/commit/8eb26ca44c68c0f81fc1e3bda4f7224939b73c6f))
* align MCP doc_set e2e test with selector param ([#185](https://github.com/patchloom/patchloom-vscode/issues/185)) ([217e3ab](https://github.com/patchloom/patchloom-vscode/commit/217e3abf52fe17dc4fe3166c265a12206191d477))

## [0.0.8](https://github.com/patchloom/patchloom-vscode/compare/patchloom-v0.0.7...patchloom-v0.0.8) (2026-06-30)


### Features

* add Linux musl managed install targets ([#179](https://github.com/patchloom/patchloom-vscode/issues/179)) ([4d46a70](https://github.com/patchloom/patchloom-vscode/commit/4d46a70f47c6e6fc5e361df986238706fa416e5a))
* align extension with patchloom CLI v0.7.0 ([#177](https://github.com/patchloom/patchloom-vscode/issues/177)) ([da702f8](https://github.com/patchloom/patchloom-vscode/commit/da702f8c06cba7f6ff4fceb3cf9086162c05d6e1))

## [0.0.7](https://github.com/patchloom/patchloom-vscode/compare/patchloom-v0.0.6...patchloom-v0.0.7) (2026-06-26)


### Features

* align extension with patchloom CLI v0.6.0 ([#171](https://github.com/patchloom/patchloom-vscode/issues/171)) ([1408da7](https://github.com/patchloom/patchloom-vscode/commit/1408da78587d75774281ca5d92c3ad9f3bf33d84))

## [0.0.6](https://github.com/patchloom/patchloom-vscode/compare/patchloom-v0.0.5...patchloom-v0.0.6) (2026-06-24)


### Bug Fixes

* address issues [#153](https://github.com/patchloom/patchloom-vscode/issues/153)-[#156](https://github.com/patchloom/patchloom-vscode/issues/156) (App wf fallback, e2e hardening, ruleset strict=false, test additions) ([#157](https://github.com/patchloom/patchloom-vscode/issues/157)) ([d2dfe21](https://github.com/patchloom/patchloom-vscode/commit/d2dfe21f040f0b78c71fb2f0eb930a025625f93a))
* bump minimum supported CLI version to 0.3.0 ([#167](https://github.com/patchloom/patchloom-vscode/issues/167)) ([acce0e4](https://github.com/patchloom/patchloom-vscode/commit/acce0e41587bf1b1181a46495657fd6cf80961cf))

## [0.0.5](https://github.com/patchloom/patchloom-vscode/compare/patchloom-v0.0.4...patchloom-v0.0.5) (2026-06-22)


### Features

* align extension with patchloom CLI v0.4.0 ([0629af9](https://github.com/patchloom/patchloom-vscode/commit/0629af926a7a9eee8d6c634eee10bc6148d4d6ad))
* align with patchloom CLI v0.4.0 ([#145](https://github.com/patchloom/patchloom-vscode/issues/145)) ([0629af9](https://github.com/patchloom/patchloom-vscode/commit/0629af926a7a9eee8d6c634eee10bc6148d4d6ad))


### Bug Fixes

* **ci:** prevent spurious Dependabot PR failures from auto-approve and @types/vscode bumps ([#143](https://github.com/patchloom/patchloom-vscode/issues/143)) ([3b50515](https://github.com/patchloom/patchloom-vscode/commit/3b505152f40ed37ac1120b5fccf4f8345d0b4cbb))

## [0.0.4](https://github.com/patchloom/patchloom-vscode/compare/patchloom-v0.0.3...patchloom-v0.0.4) (2026-06-18)


### Features

* align extension with patchloom CLI v0.2.0 and improve docs ([#130](https://github.com/patchloom/patchloom-vscode/issues/130)) ([cb58a47](https://github.com/patchloom/patchloom-vscode/commit/cb58a474453dd427943b62519aba7af15e5e2790))


### Bug Fixes

* managed install archive extraction path mismatch + e2e MCP tests ([#136](https://github.com/patchloom/patchloom-vscode/issues/136)) ([1e946a0](https://github.com/patchloom/patchloom-vscode/commit/1e946a0332a2c1d3b5d04615e950c3b1e5609e05))

## [0.0.3](https://github.com/patchloom/patchloom-vscode/compare/patchloom-v0.0.2...patchloom-v0.0.3) (2026-06-07)


### Features

* expand Quick Actions with markdown, doc mutations, and undo ([#117](https://github.com/patchloom/patchloom-vscode/issues/117)) ([3be2018](https://github.com/patchloom/patchloom-vscode/commit/3be20184f5cb96984d6237b325c352b5fd64b2d9)), closes [#114](https://github.com/patchloom/patchloom-vscode/issues/114) [#115](https://github.com/patchloom/patchloom-vscode/issues/115) [#116](https://github.com/patchloom/patchloom-vscode/issues/116)
* expose remaining medium-priority CLI commands as Quick Actions ([#122](https://github.com/patchloom/patchloom-vscode/issues/122)) ([cf652a2](https://github.com/patchloom/patchloom-vscode/commit/cf652a28ba2144dcf3b7b1f30c5242616126f6e9)), closes [#120](https://github.com/patchloom/patchloom-vscode/issues/120)


### Bug Fixes

* exclude .patchloom/ from git tracking and VSIX package ([#121](https://github.com/patchloom/patchloom-vscode/issues/121)) ([84060fb](https://github.com/patchloom/patchloom-vscode/commit/84060fbe4837abee18e8e149e2090a7f1faaccc7)), closes [#119](https://github.com/patchloom/patchloom-vscode/issues/119)

## [0.0.2](https://github.com/patchloom/patchloom-vscode/compare/patchloom-v0.0.1...patchloom-v0.0.2) (2026-06-07)


### Features

* add dynamic code coverage badge ([#87](https://github.com/patchloom/patchloom-vscode/issues/87)) ([73c7231](https://github.com/patchloom/patchloom-vscode/commit/73c72311f655611408846d4f8a031280b5fa3c95))
* cache VS Code Marketplace version badge via Gist ([#88](https://github.com/patchloom/patchloom-vscode/issues/88)) ([e24a3cc](https://github.com/patchloom/patchloom-vscode/commit/e24a3ccfeff67fee5dff3d31625a20cafb747a99))
* managed install fix + 10 competitive gap improvements ([#113](https://github.com/patchloom/patchloom-vscode/issues/113)) ([ea7fcfc](https://github.com/patchloom/patchloom-vscode/commit/ea7fcfc2425fb52f79bff2a9f256f466e0f281a3))
* MCP-aware status bar, per-editor breakdown, verify command ([#94](https://github.com/patchloom/patchloom-vscode/issues/94)) ([21fb8e8](https://github.com/patchloom/patchloom-vscode/commit/21fb8e85fcb0e292e24fbba23946a5f72858d845))
* use GitHub App token for release-please identity separation ([#89](https://github.com/patchloom/patchloom-vscode/issues/89)) ([dfb58f1](https://github.com/patchloom/patchloom-vscode/commit/dfb58f12c933d96e6c567baad9b592867e01be90)), closes [#77](https://github.com/patchloom/patchloom-vscode/issues/77)


### Bug Fixes

* align release tag format and batch template with patchloom CLI ([#98](https://github.com/patchloom/patchloom-vscode/issues/98)) ([623f60f](https://github.com/patchloom/patchloom-vscode/commit/623f60f402ce54662b597bf21fba87ca876bcdf8)), closes [#97](https://github.com/patchloom/patchloom-vscode/issues/97)
* migrate app-id to client-id in workflow app tokens ([#92](https://github.com/patchloom/patchloom-vscode/issues/92)) ([68b9fc8](https://github.com/patchloom/patchloom-vscode/commit/68b9fc85ef737b389ddbde5db8bcdb67762be876))
* replace retired shields.io Marketplace badges ([#82](https://github.com/patchloom/patchloom-vscode/issues/82)) ([00257de](https://github.com/patchloom/patchloom-vscode/commit/00257de684a68aeb814f8035a8173040a2c5781b))
* resolve CodeQL and AI code quality findings ([#100](https://github.com/patchloom/patchloom-vscode/issues/100)) ([6cf1a64](https://github.com/patchloom/patchloom-vscode/commit/6cf1a643a60f9ad5582c5bdcad37fe4ffe4dd83e))
* skip auto-merge for release PRs ([#90](https://github.com/patchloom/patchloom-vscode/issues/90)) ([6613770](https://github.com/patchloom/patchloom-vscode/commit/6613770bdda40007712eb81c951c96ae61759764))
* trim README badges to 7 dynamic essentials ([#83](https://github.com/patchloom/patchloom-vscode/issues/83)) ([8e20298](https://github.com/patchloom/patchloom-vscode/commit/8e20298d410ea28b1ac550336c9d9569967b0eed))
* update MCP test to use newline-delimited JSON-RPC ([#102](https://github.com/patchloom/patchloom-vscode/issues/102)) ([eda9e6b](https://github.com/patchloom/patchloom-vscode/commit/eda9e6ba591b03df848d4abf5f3ff0215e89cae8)), closes [#101](https://github.com/patchloom/patchloom-vscode/issues/101)
* update release URL tag format and README for patchloom v0.1.4 ([#99](https://github.com/patchloom/patchloom-vscode/issues/99)) ([f69d011](https://github.com/patchloom/patchloom-vscode/commit/f69d011fae71493eb4cf9f4979c8aa4156ac3976))
* use App token for auto-merge to unblock post-merge events ([#91](https://github.com/patchloom/patchloom-vscode/issues/91)) ([4ed6802](https://github.com/patchloom/patchloom-vscode/commit/4ed6802fc70c08e734fb58cc5c62af652ae96554))

## [0.0.1](https://github.com/patchloom/patchloom-vscode/compare/patchloom-v0.0.0...patchloom-v0.0.1) (2026-06-05)


### Features

* add output channel, search/create/doc-get actions, and batch apply ([e451e03](https://github.com/patchloom/patchloom-vscode/commit/e451e03d1d20cd57dd927acd5c26847673f74bf6)), closes [#27](https://github.com/patchloom/patchloom-vscode/issues/27) [#28](https://github.com/patchloom/patchloom-vscode/issues/28) [#29](https://github.com/patchloom/patchloom-vscode/issues/29)
* implement managed Patchloom binary install, update, and reinstall ([d272511](https://github.com/patchloom/patchloom-vscode/commit/d27251104baf73649e82a7f8ea080826913cdc97)), closes [#9](https://github.com/patchloom/patchloom-vscode/issues/9)
* log CLI invocation details in generateAgentRules ([9d0095a](https://github.com/patchloom/patchloom-vscode/commit/9d0095a4c06095797b8ba139a2b3a5c3ccfd1ff9))


### Bug Fixes

* add missing .js extension to re-export in showStatus ([2764301](https://github.com/patchloom/patchloom-vscode/commit/276430183ff2a93ed49015c5d793c9b5ef01dfbf))
* **ci:** exclude private patchloom URLs from lychee ([0277fb2](https://github.com/patchloom/patchloom-vscode/commit/0277fb23e402831cfc83c4a498c3cacdca2bdbd0))
* **ci:** fix lychee config syntax and FOSSA job gate ([a86c8c8](https://github.com/patchloom/patchloom-vscode/commit/a86c8c87d7d1097f96c571e8bc69356a85f551d4))
* **ci:** use self-hosted runner for unit tests (private repo) ([29e343c](https://github.com/patchloom/patchloom-vscode/commit/29e343c9e8e3d2106a07b9e66317bcc27a81d782))
* correct release-please-action SHA pin ([#68](https://github.com/patchloom/patchloom-vscode/issues/68)) ([de77c2f](https://github.com/patchloom/patchloom-vscode/commit/de77c2f46be8a600dc0461b3ca58149f0904d452))
* harden managed install download and cleanup ([54b061c](https://github.com/patchloom/patchloom-vscode/commit/54b061c7bdb516e879f558a28c25d70445b12bc3))
* include workspace name and log errors in generateAgentRules ([b194ce4](https://github.com/patchloom/patchloom-vscode/commit/b194ce43afff2c9321985df71c5f87b58a0cdfbc)), closes [#38](https://github.com/patchloom/patchloom-vscode/issues/38)
* make all unit tests cross-platform for Windows ([#39](https://github.com/patchloom/patchloom-vscode/issues/39)) ([2d82279](https://github.com/patchloom/patchloom-vscode/commit/2d8227986c25000195dbd445c460fddcfc73ca7e))
* make dedup test platform-aware for Windows PATHEXT ([cf8512d](https://github.com/patchloom/patchloom-vscode/commit/cf8512dd7076a42ccc22601c2c51930bd30111f0))
* patch test VS Code after download to suppress macOS windows ([7549763](https://github.com/patchloom/patchloom-vscode/commit/7549763963f24e158ba232a2391d92088d6eda32))
* re-sign VS Code app bundle after LSUIElement patch ([c010b30](https://github.com/patchloom/patchloom-vscode/commit/c010b30698de4d85d2a50e90ccab864c1f9319f3))
* remove placeholder screenshots from README ([#66](https://github.com/patchloom/patchloom-vscode/issues/66)) ([b29bbce](https://github.com/patchloom/patchloom-vscode/commit/b29bbce95e70535dd48e7d1b8b04cadb44d64279))
* resolve code quality alerts and improve Scorecard ([#54](https://github.com/patchloom/patchloom-vscode/issues/54)) ([cf5aeb0](https://github.com/patchloom/patchloom-vscode/commit/cf5aeb0896f64f1bf24ccb730de238887cb2b4d2))
* resolve npm audit vulnerabilities via overrides ([c3801a9](https://github.com/patchloom/patchloom-vscode/commit/c3801a91b30a84578473aa8cc64afaf62dc771d9)), closes [#37](https://github.com/patchloom/patchloom-vscode/issues/37)
* revert cross-platform CI matrix and use self-hosted for security ([93d21a2](https://github.com/patchloom/patchloom-vscode/commit/93d21a2b8dbbe21dd40a5445587c1ade3a19bddc))
* update integration test for 12 registered commands ([b58f606](https://github.com/patchloom/patchloom-vscode/commit/b58f6068333ee86a1e27e2bdb923f360879dce79))
* update integration test to expect 9 commands ([7e5b78e](https://github.com/patchloom/patchloom-vscode/commit/7e5b78e2d647d5b7ceae1ea5b2d4e5c1be8a35f6))
* validate create action path stays inside workspace folder ([d107a3b](https://github.com/patchloom/patchloom-vscode/commit/d107a3bbacca0f816ccb5d8714f746788c95797d))
