#!/bin/bash
# sheet.sh out cols width files...
o=$1;c=$2;w=$3;shift 3;n=$#;a=();f="";l="";i=0;r=$(((n+c-1)/c))
for x in "$@";do a+=(-i "$x");f+="[$i]scale=$w:-1[v$i];";l+="[v$i]";i=$((i+1));done
h=$(ffprobe -v error -show_entries stream=height,width -of csv=p=0 "$1"|awk -F, -v w=$w '{print int($2*w/$1)}')
lay="";for((k=0;k<n;k++));do lay+="$((k%c*w))_$((k/c*h))|";done
ffmpeg -v error -y "${a[@]}" -filter_complex "$f${l}xstack=inputs=$n:layout=${lay%|}:fill=white" "$o"
