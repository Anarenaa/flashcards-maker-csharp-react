namespace Application.Common.Interfaces.Media;

public interface IImageProcessingService
{
    Task<Stream> ResizeImageAsync(
        Stream imageStream,
        int maxDimension = 1024,
        CancellationToken cancellationToken = default);
}
