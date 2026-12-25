package io.github.victusfate.alpinerail;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertTrue;
import android.content.Context;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import java.io.InputStream;
import org.junit.Test;
import org.junit.runner.RunWith;

@RunWith(AndroidJUnit4.class)
public class OfflineGameTest {
    @Test
    public void bundlesGameAndAllSoundtracks() throws Exception {
        Context app = InstrumentationRegistry.getInstrumentation().getTargetContext();
        assertEquals("io.github.victusfate.alpinerail", app.getPackageName());
        for (String asset : new String[] {
            "index.html", "game.js", "audio/ride.mp3", "audio/canyon.mp3",
            "audio/frost.mp3", "audio/island.mp3", "audio/orbit.mp3"
        }) {
            try (InputStream stream = app.getAssets().open("public/" + asset)) {
                assertTrue(asset, stream.read() != -1);
            }
        }
    }
}
