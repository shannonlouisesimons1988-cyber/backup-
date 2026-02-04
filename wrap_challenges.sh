#!/bin/bash

# Script to add ChallengeAccessWrapper import and wrap return statements
# for all challenge files that don't already have it

CHALLENGES=(
  "FindingJoyChallenge:finding-joy"
  "HypervigilanceChallenge:hypervigilance"
  "IntrusiveThoughtsChallenge:intrusive-thoughts"
  "KnowingSelfChallenge:knowing-self"
  "MotivationChallenge:motivation"
  "NegativeThinkingChallenge:negative-thinking"
  "OverwhelmChallenge:overwhelm"
  "SelfCompassionChallenge:self-compassion"
  "SettingBoundariesChallenge:setting-boundaries"
  "SleepChallenge:sleep"
  "SocialConnectionChallenge:social-connection"
  "SomaticResetChallenge:somatic-reset"
)

for item in "${CHALLENGES[@]}"; do
  IFS=: read -r name id <<< "$item"
  file="/tmp/cc-agent/63147693/project/src/pages/challenges/${name}.tsx"

  if [ -f "$file" ]; then
    # Check if already wrapped
    if grep -q "ChallengeAccessWrapper" "$file"; then
      echo "$name already wrapped, skipping..."
      continue
    fi

    echo "Processing $name..."

    # Create temp file
    tmpfile=$(mktemp)

    # Add import after the last existing import
    awk '
      /^import .* from .*EmergencyHelp.*;$/ {
        print;
        print "import { ChallengeAccessWrapper } from '\''../../components/ChallengeAccessWrapper'\'';"
        next
      }
      /^import .* from .*BackButton.*;$/ && !found {
        print;
        if (getline nextline > 0) {
          if (nextline !~ /^import/) {
            print "import { ChallengeAccessWrapper } from '\''../../components/ChallengeAccessWrapper'\'';"
            print nextline
            found=1
          } else {
            print nextline
          }
        }
        next
      }
      { print }
    ' "$file" > "$tmpfile"

    mv "$tmpfile" "$file"
    echo "Added import to $name"
  fi
done

echo "Done!"
