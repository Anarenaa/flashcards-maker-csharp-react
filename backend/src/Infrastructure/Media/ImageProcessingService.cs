using Application.Common.Interfaces.Media;
using SkiaSharp;

namespace Infrastructure.Media;

public class ImageProcessingService : IImageProcessingService
{
    public async Task<Stream> ResizeImageAsync(
        Stream imageStream,
        int maxDimension = 1024,
        CancellationToken cancellationToken = default)
    {
        if (imageStream.CanSeek)
        {
            imageStream.Position = 0;
        }

        using var memoryStream = new MemoryStream();
        await imageStream.CopyToAsync(memoryStream, cancellationToken);
        var bytes = memoryStream.ToArray();

        using var original = SKBitmap.Decode(bytes);
        if (original is null)
        {
            return new MemoryStream(bytes);
        }

        if (original.Width <= maxDimension && original.Height <= maxDimension)
        {
            return new MemoryStream(bytes);
        }

        var ratio = Math.Min((float)maxDimension / original.Width, (float)maxDimension / original.Height);
        var targetWidth = Math.Max(1, (int)(original.Width * ratio));
        var targetHeight = Math.Max(1, (int)(original.Height * ratio));

        using var resized = original.Resize(new SKImageInfo(targetWidth, targetHeight), SKSamplingOptions.Default);
        if (resized is null)
        {
            return new MemoryStream(bytes);
        }

        using var image = SKImage.FromBitmap(resized);
        using var data = image.Encode(SKEncodedImageFormat.Jpeg, 80);

        var outputStream = new MemoryStream();
        data.SaveTo(outputStream);
        outputStream.Position = 0;
        return outputStream;
    }
}
