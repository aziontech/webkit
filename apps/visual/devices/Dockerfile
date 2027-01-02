FROM mcr.microsoft.com/playwright:v1.66.0-noble@sha256:34fd38488e4367bb217f88795119f8f07eb2822ee8684d7f24d3430945319bbe

ARG IMAGE="system-images;android-35;google_apis;x86_64"

ENV ANDROID_HOME=/opt/android ANDROID_AVD_HOME=/opt/avd
ENV PATH=/opt/android/cmdline-tools/latest/bin:/opt/android/platform-tools:/opt/android/emulator:$PATH

RUN apt-get update -qq \
  && apt-get install -y -qq openjdk-17-jdk-headless unzip curl libpulse0 libxkbfile1 libxcursor1 libgl1 libxcb-cursor0 >/dev/null \
  && rm -rf /var/lib/apt/lists/*

RUN mkdir -p "$ANDROID_HOME/cmdline-tools" "$ANDROID_AVD_HOME" \
  && curl -fsSL -o /tmp/tools.zip https://dl.google.com/android/repository/commandlinetools-linux-11076708_latest.zip \
  && unzip -q /tmp/tools.zip -d "$ANDROID_HOME/cmdline-tools" \
  && mv "$ANDROID_HOME/cmdline-tools/cmdline-tools" "$ANDROID_HOME/cmdline-tools/latest" \
  && rm /tmp/tools.zip

RUN yes | sdkmanager --licenses >/dev/null; sdkmanager platform-tools emulator "$IMAGE" >/dev/null \
  && echo no | avdmanager create avd -n pixel -k "$IMAGE" -d pixel_7
