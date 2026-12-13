import tensorflow as tf
import tensorflow_hub as hub

model = hub.load(
    "https://tfhub.dev/google/movenet/singlepose/thunder/4"
)
movenet = model.signatures["serving_default"]

def run_movenet(frame):
    img = tf.image.resize_with_pad(
        tf.expand_dims(frame, axis=0), 256, 256
    )
    img = tf.cast(img, dtype=tf.int32)
    outputs = movenet(img)
    return outputs["output_0"].numpy()[0][0]  # (17,3)
