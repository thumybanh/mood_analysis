import pandas as pd 
import requests
import time

df = pd.read_excel('MetalSongsfromSpotify.xlsx', header=1)

results = [] 

data = df['Artist and Title'].str.split(' - ',n=1)
for i in data: 
    artist = i[0]
    song = i[1]

    for attempt in range(3):
        try:
            response = requests.get("http://localhost:3000/api/track-analysis", params={"song" : song, "artist": artist})
            result = response.json()

            if "exceeded" in str(result).lower():
                time.sleep(10)
                continue
            break
        except Exception as e: 
            print(f"Failed song: {song} - {e}")
            result = {'song_name': song, 'artist_name': artist, "error:": str(e)}
            time.sleep(5)

    result['song_name'] = song
    result['artist_name'] = artist
    results.append(result)
    time.sleep(2) # wait 2  second between each song to prevent api blocks

exportCSV = pd.DataFrame(results)
exportCSV.to_excel('songsData.xlsx', index=False)



